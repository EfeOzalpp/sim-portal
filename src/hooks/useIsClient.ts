"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// false on the server and during hydration, true once running in the browser. For browser-only
// rendering (portals into document.body) without a mount effect.
export function useIsClient() {
	return useSyncExternalStore(subscribe, () => true, () => false);
}
