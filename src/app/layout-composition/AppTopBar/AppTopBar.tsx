"use client";

import { useEffect } from "react";
import type { Session } from "next-auth";
import { useHtmlAttribute } from "@/hooks/useHtmlAttribute";
import Button from "@/components/button";
import { DesktopOnly } from "@/components/layout/breakpoints";
import { PageChromeSlot } from "@/components/layout/PageChrome/slots";
import ThemeSwitch from "@/app/layout-composition/NavBar/theme/ThemeSwitch";
import ColorThemePopover from "@/app/layout-composition/NavBar/theme/ColorThemePopover";
import UserAccountLink from "@/app/layout-composition/NavBar/links/UserAccountLink";
import styles from "@/app/layout-composition/AppTopBar/AppTopBar.module.css";

const DESKTOP_NAV_STORAGE_KEY = "sim-desktop-nav";
const DESKTOP_NAV_ATTRIBUTE = "data-desktop-nav";

interface AppTopBarProps {
	user: Session["user"];
}

export default function AppTopBar({ user }: AppTopBarProps) {
	// html[data-desktop-nav] is the source of truth (the layout's CSS reads it too).
	const isNavExpanded = useHtmlAttribute(DESKTOP_NAV_ATTRIBUTE) === "expanded";

	// Restore the saved choice once on load.
	useEffect(() => {
		const storedValue = window.localStorage.getItem(DESKTOP_NAV_STORAGE_KEY);
		document.documentElement.setAttribute(DESKTOP_NAV_ATTRIBUTE, storedValue === "expanded" ? "expanded" : "collapsed");
	}, []);

	const toggleDesktopNav = () => {
		const nextValue = isNavExpanded ? "collapsed" : "expanded";
		document.documentElement.setAttribute(DESKTOP_NAV_ATTRIBUTE, nextValue);
		window.localStorage.setItem(DESKTOP_NAV_STORAGE_KEY, nextValue);
	};

	return (
		<header className={styles.root} aria-label="Page header" data-chrome-surface>
			<div className={styles.leadGroup}>
				<div className={styles.leading}>
					<div className={styles.menuCell}>
						<Button
							surface="page"
							variant="icon"
							aria-label={isNavExpanded ? "Collapse navigation menu" : "Expand navigation menu"}
							aria-pressed={isNavExpanded}
							className="aria-pressed:bg-transparent! aria-pressed:hover:bg-[var(--button-icon-bg-hover)]!"
							onClick={toggleDesktopNav}
							icon="menu/menu.svg"
						/>
					</div>
					<div className={`${styles.brand} brand-text`}>SIM</div>
				</div>
				<PageChromeSlot id="page-chrome-title-slot" className={`${styles.titleSlot} brand-text`} />
			</div>
			<PageChromeSlot id="page-chrome-scope-slot" className={styles.scopeSlot} />
			<PageChromeSlot id="page-chrome-controls-slot" className={styles.controlsSlot} />
			<div className={styles.tools} data-chrome-region="tools">
				<DesktopOnly>
					<ThemeSwitch iconOnly />
					<ColorThemePopover side="bottom" align="end" />
					<UserAccountLink user={user} iconOnly />
				</DesktopOnly>
			</div>
		</header>
	);
}
