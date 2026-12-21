"use client";

import { useState } from "react";
import clsx from "clsx";
import Popover from "@/components/popover";
import Button from "@/components/button";
import { selectItemVariants } from "@/components/select/styles";
import { COLOR_THEMES, isColorTheme, type ColorTheme } from "@/constants/color-themes";
import { setHtmlAttributeInstantly, useHtmlAttribute } from "@/hooks/useHtmlAttribute";

const optionButtonClassName = "w-full border-0 bg-transparent text-left hover:bg-[var(--contrast-surface-hovered-item-bg)]!";

interface ColorThemePopoverProps {
	side?: "top" | "bottom";
	align?: "start" | "end";
}

export default function ColorThemePopover({ side = "top", align = "start" }: ColorThemePopoverProps) {
	const [open, setOpen] = useState(false);
	// Same source as ThemeSwitch: follows data-color-theme regardless of what changed it (this popover,
	// ThemeStorageSync's init read, or anything else).
	const attribute = useHtmlAttribute("data-color-theme");
	const colorTheme: ColorTheme = isColorTheme(attribute) ? attribute : "default";

	function handleSelect(id: ColorTheme) {
		if (id === colorTheme) return;
		setHtmlAttributeInstantly("data-color-theme", id);
	}

	return (
		<Popover
			side={side}
			align={align}
			open={open}
			onOpenChange={setOpen}
			toggle
			trigger={
				<Button
					surface="page"
					variant="icon"
					icon="color/brush.svg"
					aria-label="Color theme"
				/>
			}
		>
			<div className="flex min-w-[10rem] flex-col gap-0.5">
				<span className="ui-label block px-4 pt-0.5 pb-1">Color</span>
				<div className="flex flex-col gap-0.5" role="listbox">
					{COLOR_THEMES.map((option) => (
						<button
							key={option.id}
							type="button"
							role="option"
							aria-selected={colorTheme === option.id}
							className={clsx(selectItemVariants({ selected: colorTheme === option.id }), optionButtonClassName)}
							onClick={() => handleSelect(option.id)}
						>
							{option.label}
						</button>
					))}
				</div>
			</div>
		</Popover>
	);
}
