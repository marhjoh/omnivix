import { useSyncExternalStore } from "react";

const noChanges = () => () => {};

/** False on the server and while hydrating, so the first render matches the server's HTML. */
export function useInBrowser(): boolean {
  return useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
}
