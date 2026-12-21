"use client";

import { createPortal } from "react-dom";
import { useIsClient } from "@/hooks/useIsClient";
import { EngineHost } from "@/scene-canvas/EngineHost";
import { useDocumentDarkMode } from "@/scene-canvas/hooks/useDocumentDarkMode";

function toggleTheme(dark: boolean) {
	const next = dark ? "light" : "dark";
	document.documentElement.dataset.theme = next;
	try {
		localStorage.setItem("sim-theme", next);
	} catch {}
}

export default function CanvasPreviewPage() {
	const isClient = useIsClient();
	const dark = useDocumentDarkMode();
	if (!isClient) return null;

	return createPortal(
		<div className="fixed inset-0 z-[10000]">
			<div id="sim-canvas-root" className="absolute inset-0">
				<EngineHost id="sim" />
			</div>
			<button
				type="button"
				onClick={() => toggleTheme(dark)}
				className="absolute top-3 right-3 cursor-pointer rounded-md border border-white/30 bg-black/40 px-3 py-1.5 text-xs text-white backdrop-blur-sm hover:bg-black/60"
			>
				{dark ? "Light" : "Dark"}
			</button>
		</div>,
		document.body,
	);
}
