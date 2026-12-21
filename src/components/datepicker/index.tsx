"use client";

import type { ReactNode } from "react";
import { ConfigProvider, DatePicker as AntDatePicker, type DatePickerProps } from "antd";
import type { RangePickerProps } from "antd/es/date-picker";
import { datePickerThemeDark, datePickerThemeLight } from "@/components/datepicker/styles";
import { useHtmlAttribute } from "@/hooks/useHtmlAttribute";
import "@/components/datepicker/datepicker-theme.css";

// Tracks the app's light/dark attribute directly, rather than depending on
// some provider mounted elsewhere — this component carries its own theming,
// same as every other primitive in this app.
function DatePickerThemeProvider({ children }: { children: ReactNode }) {
	const dark = useHtmlAttribute("data-theme") === "dark";

	return (
		<ConfigProvider theme={dark ? datePickerThemeDark : datePickerThemeLight} wave={{ disabled: true }}>
			{children}
		</ConfigProvider>
	);
}

export function DatePicker(props: DatePickerProps) {
	return (
		<DatePickerThemeProvider>
			<AntDatePicker size="large" {...props} />
		</DatePickerThemeProvider>
	);
}

export function RangePicker(props: RangePickerProps) {
	return (
		<DatePickerThemeProvider>
			<AntDatePicker.RangePicker size="large" {...props} />
		</DatePickerThemeProvider>
	);
}
