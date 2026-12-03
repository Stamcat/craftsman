import type { DateTimePickerProps } from "react-datetime-picker";
import type { SerializedStyles } from "./types";

export function isEmpty(value: unknown): boolean {
    return (
        value === undefined ||
        value === null ||
        (typeof value === "object" && Object.keys(value as object).length === 0) ||
        (typeof value === "string" && value.trim().length === 0) ||
        (typeof value === "string" && value === " ")
    );
}
export function validateEmail(value: string): boolean {
    // eslint-disable-next-line sonarjs/super-linear-regex -- the literal `@`/`.` separators bound each run, no ambiguous backtracking
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
}

/**
 * This exists in Stamcat/Localize, but since we're using so little of it at this point in time,
 * we're duplicating code to reduce dependency
 */
export const getUnitLabel = (
    locale: Intl.LocalesArgument,
    unit: Intl.NumberFormatOptions["unit"],
    override?: string,
): string =>
    override ??
    new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" })
        .formatToParts(1)
        .find((p) => p.type === "unit")?.value ??
    String(unit);

/**
 * This exists in Stamcat/Localize, but since we're using so little of it at this point in time,
 * we're duplicating code to reduce dependency
 */
export const is24HourFormat = (locale: Intl.LocalesArgument) => {
    const options = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions();
    return options.hourCycle === "h23" || options.hourCycle === "h24";
};

export const getAmPmLabels = (locale: Intl.LocalesArgument): [string, string] => {
    const fmt = new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true });
    const am = fmt.formatToParts(new Date(2000, 0, 1, 9)).find((p) => p.type === "dayPeriod")?.value ?? "AM";
    const pm = fmt.formatToParts(new Date(2000, 0, 1, 21)).find((p) => p.type === "dayPeriod")?.value ?? "PM";
    return [am, pm];
};

export const formatTime = (value: DateTimePickerProps["value"], locale: Intl.LocalesArgument): string => {
    if (!(value instanceof Date)) {
        return "--:--";
    }
    return new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).format(value);
};

/**
 * Emotion's SerializedStyles has no toString override, so handing one to a plain
 * template literal (as the design-system's `breakpoint` does) yields "[object Object]".
 * Unwraps it — and any chained `next` styles — into the raw CSS string instead.
 */
export const toCssString = (styles: string | SerializedStyles): string => {
    if (typeof styles === "string") {
        return String(styles);
    }
    let result = "";
    let node: SerializedStyles | undefined = styles;
    while (node) {
        result = node.styles + result;
        node = node.next;
    }
    return result;
};
