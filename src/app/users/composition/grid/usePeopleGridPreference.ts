"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useIsMobile } from "@/components/layout/breakpoints";
import { PEOPLE_GRID_PREFERENCES, peopleGridColumns } from "@/constants/people-grid";

// The column counts live as CSS variables on <html> (set before paint by peopleGridInitScript), so
// read them from there and re-render when the inline style changes.
function subscribeToHtmlStyle(onChange: () => void) {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
	return () => observer.disconnect();
}

export function usePeopleGridPreference() {
	const isMobile = useIsMobile();
	const device = isMobile ? "mobile" : "desktop";
	const settings = PEOPLE_GRID_PREFERENCES[device];
	const cardsPerRow = useSyncExternalStore(
		subscribeToHtmlStyle,
		() => peopleGridColumns(document.documentElement.style.getPropertyValue(settings.property), device),
		() => settings.defaultValue,
	);

	// Follow changes saved in another tab.
	useEffect(() => {
		function syncStorage(event: StorageEvent) {
			for (const viewport of ["desktop", "mobile"] as const) {
				const preference = PEOPLE_GRID_PREFERENCES[viewport];
				if (event.key !== preference.key && event.key !== null) continue;
				const count = peopleGridColumns(event.newValue, viewport);
				document.documentElement.style.setProperty(preference.property, String(count));
			}
		}
		window.addEventListener("storage", syncStorage);
		return () => window.removeEventListener("storage", syncStorage);
	}, []);

	function setColumns(count: number) {
		const value = Math.min(Math.max(Math.round(count), settings.min), settings.max);
		document.documentElement.style.setProperty(settings.property, String(value));
		try {
			window.localStorage.setItem(settings.key, String(value));
		} catch {
			// Keep the in-memory preference usable when storage is blocked.
		}
	}

	return { cardsPerRow, setColumns, minCardsPerRow: settings.min, maxCardsPerRow: settings.max };
}
