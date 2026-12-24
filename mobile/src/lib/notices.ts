import * as BackgroundTask from "expo-background-task";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import * as TaskManager from "expo-task-manager";
import { messages } from "./language";
import { sendWaiting } from "./outbox";
import { callApi, getAccess } from "./server";
import { restoreAccess } from "./session";

/**
 * Notices about new online orders. The phone asks our own server, so no other
 * company sees them, and the notice never says who ordered or what.
 */

const channel = "orders";
const noticeId = "new-orders";
const lastCount = "orders-told";
const switchName = "order-notices";
const taskName = "check-shop";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

/** Must be known before any screen opens: Android starts the app without one for this. */
TaskManager.defineTask(taskName, async () => {
  const context = restoreAccess();
  if (!context || !getAccess()) return BackgroundTask.BackgroundTaskResult.Success;
  await sendWaiting(context.business.id);
  if (wantsNotices()) {
    const { data } = await callApi<{ count: number }>("GET", "/api/v1/store/orders/new");
    if (data) await tellOrders(data.count);
  }
  return BackgroundTask.BackgroundTaskResult.Success;
});

export const wantsNotices = () => SecureStore.getItem(switchName) === "on";

/** Turns the notices on or off. Gives false when Android does not allow them. */
export async function setNotices(on: boolean): Promise<boolean> {
  if (on) {
    await Notifications.setNotificationChannelAsync(channel, { name: messages.Nav.store, importance: Notifications.AndroidImportance.HIGH });
    if (!(await Notifications.requestPermissionsAsync()).granted) return false;
  }
  SecureStore.setItem(switchName, on ? "on" : "off");
  return true;
}

/** Android decides the exact moment. It is never more often than every 15 minutes. */
export const startBackgroundWork = () => BackgroundTask.registerTaskAsync(taskName, { minimumInterval: 15 }).catch(() => null);
export const stopBackgroundWork = () => BackgroundTask.unregisterTaskAsync(taskName).catch(() => null);

/** Tells once each time the number grows. The new notice takes the place of the old one, and none is left when no order waits. */
export async function tellOrders(count: number): Promise<void> {
  const told = Number(SecureStore.getItem(lastCount) ?? 0);
  if (count !== told) SecureStore.setItem(lastCount, String(count));
  if (count === 0) await Notifications.dismissNotificationAsync(noticeId);
  if (count <= told || !wantsNotices()) return;
  await Notifications.scheduleNotificationAsync({
    identifier: noticeId,
    content: { title: messages.Nav.orderCame },
    trigger: { channelId: channel },
  });
}

/** Opens the orders when someone touches the notice. */
export function whenNoticeTouched(open: () => void): () => void {
  if (Notifications.getLastNotificationResponse()) {
    Notifications.clearLastNotificationResponse();
    open();
  }
  const watch = Notifications.addNotificationResponseReceivedListener(open);
  return () => watch.remove();
}
