import * as SecureStore from "expo-secure-store";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import { shopFrom } from "@/components/app/shop-from";
import type { Context } from "@/server/auth/context";
import type { Permission } from "@/shared/permissions";
import { planHas, type Feature } from "@/shared/plans";
import { forgetAnswers, keepAnswer, keptAnswer, waitingBills } from "./device";
import { endLogin } from "./login";
import { callApi, getAccess, setAccess, whenClosedDoor, type Access } from "./server";
import { signOutPages } from "./web-login";

/** Who is signed in on this phone, and the shop they opened. */
type State =
  | { is: "starting" }
  | { is: "out" }
  /** Signed in, but the shop was never loaded on this phone and there is no internet. */
  | { is: "unreachable" }
  /** Signed in, but the shop cannot be opened. The code says why. */
  | { is: "blocked"; code: string }
  | { is: "in"; context: Context };

type Session = {
  state: State;
  /** Reads the shop again, and says if it worked. */
  load: () => Promise<void>;
  enter: (access: Access) => Promise<void>;
  /** Moves this phone to another branch or counter. */
  choosePlace: (place: { branchId?: string; counterId?: string }) => Promise<void>;
  /** Gives the number of unsent bills when it could not sign out because of them. */
  signOut: () => Promise<number>;
};

const SessionContext = createContext<Session | null>(null);
const readAgainAfter = 60_000;

function saveAccess(access: Access | null): void {
  setAccess(access);
  if (access) SecureStore.setItem("access", JSON.stringify(access));
  else void SecureStore.deleteItemAsync("access");
}

/** Also used by the background work, which runs without any screen. */
export function restoreAccess(): Context | null {
  const saved = SecureStore.getItem("access");
  if (!saved) return null;
  setAccess(JSON.parse(saved) as Access);
  return keptAnswer<Context>("me");
}

function firstState(): State {
  const context = restoreAccess();
  if (context) return { is: "in", context };
  return getAccess() ? { is: "starting" } : { is: "out" };
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(firstState);
  const lastRead = useRef(0);

  const leave = useCallback(() => {
    saveAccess(null);
    forgetAnswers();
    signOutPages();
    setState({ is: "out" });
  }, []);

  const load = useCallback(async () => {
    lastRead.current = Date.now();
    const { data, error } = await callApi<Context>("GET", "/api/v1/me");
    if (data) {
      saveAccess({ token: getAccess()!.token, branchId: data.branch.id, counterId: data.counter.id });
      keepAnswer("me", data);
      setState({ is: "in", context: data });
    } else if (error.code === "offline" || error.code === "unexpected") {
      setState((now) => (now.is === "in" ? now : { is: "unreachable" }));
    }
  }, []);

  useEffect(() => {
    whenClosedDoor((code) => (code === "sign_in" ? leave() : setState({ is: "blocked", code })));
    if (getAccess()) void load();
    // Someone may have changed this person's permissions or the plan meanwhile.
    const watch = AppState.addEventListener("change", (now) => {
      if (now === "active" && getAccess() && Date.now() - lastRead.current > readAgainAfter) void load();
    });
    return () => watch.remove();
  }, [leave, load]);

  const session = useMemo<Session>(
    () => ({
      state,
      load,
      async enter(access) {
        saveAccess(access);
        await load();
      },
      async choosePlace(place) {
        saveAccess({ ...getAccess()!, ...place });
        await load();
      },
      async signOut() {
        // Unsent bills need this login to be sent, so it stays until they are.
        const waiting = (await waitingBills()).length;
        if (waiting === 0) {
          await endLogin();
          leave();
        }
        return waiting;
      },
    }),
    [state, load, leave],
  );
  return <SessionContext value={session}>{children}</SessionContext>;
}

export function useSession(): Session {
  return useContext(SessionContext)!;
}

/** The open shop, and what this person may do in it. Only for screens that are shown when signed in. */
export function useShop() {
  const { state } = useSession();
  if (state.is !== "in") throw new Error("useShop only works when a shop is open");
  const { context } = state;
  return useMemo(() => {
    const shop = shopFrom(context);
    return {
      ...shop,
      email: context.user.email,
      planKind: context.planKind,
      planEndsAt: context.planEndsAt,
      appEndsAt: context.appEndsAt,
      counters: context.branch.counters,
      can: (permission: Permission) => shop.permissions.includes(permission),
      has: (feature: Feature) => planHas(shop.plan, feature),
    };
  }, [context]);
}
