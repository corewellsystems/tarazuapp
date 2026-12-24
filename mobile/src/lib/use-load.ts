import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import type { ApiError } from "@/lib/api";
import { keepAnswer, keptAnswer } from "./device";
import { useIsOnline } from "./online";
import { useOutbox } from "./outbox";
import { callApi } from "./server";
import { useShop } from "./session";

type Loaded<T> = {
  name: string;
  data: T | null;
  error: ApiError | null;
  /** From the server just now, and not the last answer this phone kept. */
  isFresh: boolean;
};

/**
 * Reads one address each time its screen comes to the front, and again when the
 * internet is back or a waiting bill has been sent. The last answer is
 * shown first, so a screen is never empty and still opens without internet.
 * A search is not kept: the old rows stay until the found ones arrive.
 */
export function useLoad<T>(path: string, isSearch = false) {
  const name = `${useShop().branch.id} ${path}`;
  const [loaded, setLoaded] = useState<Loaded<T>>(() => ({ name, data: keptAnswer<T>(name), error: null, isFresh: false }));
  const [isLoading, setLoading] = useState(false);
  if (loaded.name !== name) setLoaded({ name, data: isSearch ? loaded.data : keptAnswer<T>(name), error: null, isFresh: false });

  const reload = useCallback(async () => {
    setLoading(true);
    const { data, error } = await callApi<T>("GET", path);
    setLoading(false);
    if (data !== undefined && !isSearch) keepAnswer(name, data);
    // Another branch or filter may have been picked meanwhile.
    setLoaded((now) => (now.name !== name ? now : data !== undefined ? { name, data, error: null, isFresh: true } : { ...now, error: error! }));
  }, [name, path, isSearch]);

  const isOnline = useIsOnline();
  const waiting = useOutbox().bills.length;
  useFocusEffect(useCallback(() => void reload(), [reload, isOnline, waiting]));

  return { data: loaded.data, error: loaded.error, isFresh: loaded.isFresh, isLoading, reload };
}
