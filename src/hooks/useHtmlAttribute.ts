"use client";

import { useSyncExternalStore } from "react";

// Reads an attribute on <html> (e.g. data-theme) and re-renders whenever anything changes it.
// null on the server and during hydration, like an attribute that isn't set.
export function useHtmlAttribute(name: string): string | null {
	return useSyncExternalStore(
		(onChange) => {
			const observer = new MutationObserver(onChange);
			observer.observe(document.documentElement, { attributes: true, attributeFilter: [name] });
			return () => observer.disconnect();
		},
		() => document.documentElement.getAttribute(name),
		() => null,
	);
}

// Sets an attribute on <html> with transitions suppressed for one frame, so colors snap instantly
// (see styling-theme.css).
export function setHtmlAttributeInstantly(name: string, value: string) {
	const root = document.documentElement;
	root.classList.add("theme-toggle-in-progress");
	root.setAttribute(name, value);

	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			root.classList.remove("theme-toggle-in-progress");
		});
	});
}
