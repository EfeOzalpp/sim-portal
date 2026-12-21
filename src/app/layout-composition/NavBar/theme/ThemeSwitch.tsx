"use client";

import { Button } from "@/components/button";
import { setHtmlAttributeInstantly, useHtmlAttribute } from "@/hooks/useHtmlAttribute";
import styles from "@/app/layout-composition/NavBar/NavItems.module.css";

type Theme = "light" | "dark";

interface ThemeSwitchProps {
	iconOnly?: boolean;
}

export default function ThemeSwitch({ iconOnly = false }: ThemeSwitchProps) {
	// Follows html[data-theme] whatever changes it.
	const theme: Theme = useHtmlAttribute("data-theme") === "dark" ? "dark" : "light";
	const nextTheme: Theme = theme === "dark" ? "light" : "dark";

	function handleToggle() {
		setHtmlAttributeInstantly("data-theme", nextTheme);
	}

	if (iconOnly) {
		return (
			<Button
				surface="page"
				variant="icon"
				icon={theme === "dark" ? "theme-switch/light_mode.svg" : "theme-switch/dark_mode.svg"}
				onClick={handleToggle}
				aria-label={`Switch to ${nextTheme} mode`}
			/>
		);
	}

	return (
		<Button
			variant="nav"
			onClick={handleToggle}
			aria-label={`Switch to ${nextTheme} mode`}
			aria-pressed={theme === "dark"}
		>
			<span className={styles.navItemContent}>
				<span
					className={`${styles.navIcon} ${styles.themeIcon} ${theme === "dark" ? styles.lightModeIcon : styles.darkModeIcon}`}
					aria-hidden="true"
				/>
				<span className={styles.navLabel}>
					{nextTheme === "dark" ? "Dark theme" : "Light theme"}
				</span>
			</span>
		</Button>
	);
}
