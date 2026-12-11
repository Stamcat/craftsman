import { lazy, type ComponentType } from "react";

type NamedExportModule<K extends string> = Record<K, ComponentType>;

// Centralizes the named-export -> lazy() default-export mapping so route modules can keep named exports.
export const lazyComponent = <K extends string>(importModule: () => Promise<NamedExportModule<K>>, exportName: K) =>
    lazy(() => importModule().then((module): { default: ComponentType } => ({ default: module[exportName] })));
