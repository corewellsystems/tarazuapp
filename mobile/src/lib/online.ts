import * as Network from "expo-network";
import { useSyncExternalStore } from "react";

/** Is there a network at all? A request can still fail, and then it counts as offline too. */
let online = true;
const listeners = new Set<() => void>();

function set(state: Network.NetworkState): void {
  const next = state.isConnected !== false;
  if (next === online) return;
  online = next;
  listeners.forEach((listener) => listener());
}

void Network.getNetworkStateAsync().then(set);
Network.addNetworkStateListener(set);

export const isOnline = () => online;

export function watchOnline(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useIsOnline = () => useSyncExternalStore(watchOnline, isOnline);
