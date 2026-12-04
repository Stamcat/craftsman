import type { CSSObject, ComponentThemeOverrides, SerializedStyles, RegisteredComponent, Theme } from "./types";
import { componentSelectors } from "./components";
import { cssObjectToCssText, toCSSObject } from "./utilities";
import { colors, widths } from "../global/variables";

function buildRootStyle(root: Theme["root"]): string | undefined {
    if (!root) {
        return undefined;
    }

    if (typeof root === "string") {
        const value = root.trim();
        return value.includes("{") ? value : `:root { ${value} }`;
    }

    return cssObjectToCssText(":root", toCSSObject(root));
}

function buildComponentStyle(selector: string, styles: CSSObject | SerializedStyles | string): string {
    if (typeof styles === "string") {
        const value = styles.trim();
        return value.includes("{") ? value : `${selector} { ${value} }`;
    }

    return cssObjectToCssText(selector, toCSSObject(styles));
}

function buildComponentThemeOverrides(components?: ComponentThemeOverrides): string[] {
    return (Object.keys(componentSelectors) as RegisteredComponent[])
        .map((componentName) => {
            const styles = components?.[componentName];
            return styles ? buildComponentStyle(componentSelectors[componentName], styles) : undefined;
        })
        .filter((value): value is string => Boolean(value));
}

function buildWidthOverrides(widthOverrides?: Theme["widths"]): string | undefined {
    if (!widthOverrides || Object.keys(widthOverrides).length === 0) {
        return undefined;
    }
    const vars = Object.entries(widthOverrides)
        .map(([key, value]) => `--w-${key}: ${value}px;`)
        .join(" ");
    return `:root { ${vars} }`;
}

function buildScaleOverrides(scales?: Theme["scales"]): string | undefined {
    if (!scales) {
        return undefined;
    }
    const entries = Object.entries(scales) as Array<[string, Record<string, string> | undefined]>;
    const vars = entries
        .flatMap(([scaleName, keys]) =>
            Object.entries(keys ?? {}).map(([key, value]) => `--${scaleName}-${key}: ${value};`),
        )
        .join(" ");
    return vars ? `:root { ${vars} }` : undefined;
}

export type ThemeBuilderOptions = {
    layered?: boolean;
};

export function themeBuilder(theme: Theme, options?: ThemeBuilderOptions) {
    const layered = options?.layered ?? true;
    const baseRules = [`:root { ${widths} ${colors} }`, buildRootStyle(theme.base)].filter(Boolean).join("\n");
    const themeRules = [
        cssObjectToCssText(":root", { ...(theme.colors || {}) }),
        buildWidthOverrides(theme.widths),
        buildScaleOverrides(theme.scales),
        buildRootStyle(theme.root),
        ...buildComponentThemeOverrides(theme.components),
    ]
        .filter(Boolean)
        .join("\n");

    if (!layered) {
        return [`@layer cf-base {`, baseRules, `}`, "@layer cf-theme {", themeRules, "}"].filter(Boolean).join("\n");
    }

    return [
        "@layer cf-base, cf-component, cf-theme;",
        "@layer cf-base {",
        baseRules,
        "}",
        "@layer cf-theme {",
        themeRules,
        "}",
    ]
        .filter(Boolean)
        .join("\n");
}
