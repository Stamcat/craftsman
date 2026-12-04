"use client";

import { useId, useState } from "react";
import clsx from "clsx";
import { LuPanelLeft, LuPanelRight } from "react-icons/lu";
import "./Sidebar.scss";
import { width as w } from "../../styles/utilities/layout";

export type SidebarItemType = {
    /** Stable identity for the item; auto-generated from the list index if omitted. */
    id?: string;
    icon?: React.ReactNode;
    label: React.ReactNode;
    href?: string;
    onClick?: () => void;
    active?: boolean;
    disabled?: boolean;
    /** Nested items, rendered indented below this one. Hidden while the sidebar is collapsed. */
    items?: SidebarItemType[];
};

export type SidebarProps = Omit<React.ComponentPropsWithoutRef<"aside">, "onChange"> & {
    items: SidebarItemType[];
    header?: React.ReactNode | ((collapsed: boolean) => React.ReactNode);
    footer?: React.ReactNode | ((collapsed: boolean) => React.ReactNode);
    /** Controlled collapsed state. Omit to let Sidebar manage its own state. */
    collapsed?: boolean;
    /** Initial collapsed state when uncontrolled. */
    defaultCollapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
    /** Renders the built-in collapse/expand toggle button. Defaults to `true`. */
    collapsible?: boolean;
    side?: "left" | "right";
    /** Expanded width. Accepts a number (px) or any CSS length. Defaults to `256`. */
    width?: number | string;
    /** Collapsed, icon-only rail width. Accepts a number (px) or any CSS length. Defaults to `64`. */
    collapsedWidth?: number | string;
    /** Overrides for this component's user-facing strings; all default to English. */
    labels?: {
        expand?: string;
        collapse?: string;
    };
};

const resolveSlot = (slot: SidebarProps["header"], collapsed: boolean) =>
    typeof slot === "function" ? slot(collapsed) : slot;

const resolveLength = (length: number | string) => (typeof length === "number" ? `${length}px` : length);

const resolveId = (item: SidebarItemType, index: number, generatedId: string) => item.id ?? `${generatedId}-${index}`;

type SidebarItemProps = Readonly<{
    item: SidebarItemType;
    itemId: string;
    collapsed: boolean;
    depth: number;
}>;

const SidebarItem: React.FC<SidebarItemProps> = ({ item, itemId, collapsed, depth }) => {
    const Tag = item.href ? "a" : "button";
    const hasChildren = !isEmptyItems(item.items);

    return (
        <li className="sidebar__item-wrapper" data-depth={depth}>
            <Tag
                type={Tag === "button" ? "button" : undefined}
                href={item.href}
                className="sidebar__item"
                data-active={item.active}
                disabled={Tag === "button" ? item.disabled : undefined}
                aria-disabled={Tag === "a" ? item.disabled : undefined}
                aria-current={item.active ? "page" : undefined}
                title={collapsed && typeof item.label === "string" ? item.label : undefined}
                onClick={item.disabled ? undefined : item.onClick}>
                {item.icon ? (
                    <span className="sidebar__item-icon" aria-hidden="true">
                        {item.icon}
                    </span>
                ) : null}
                <span className="sidebar__item-label">{item.label}</span>
            </Tag>
            {hasChildren && !collapsed ? (
                <ul className="sidebar__group">
                    {(item.items ?? []).map((child, index) => (
                        <SidebarItem
                            key={resolveId(child, index, itemId)}
                            item={child}
                            itemId={resolveId(child, index, itemId)}
                            collapsed={collapsed}
                            depth={depth + 1}
                        />
                    ))}
                </ul>
            ) : null}
        </li>
    );
};

function isEmptyItems(items: SidebarItemType[] | undefined): boolean {
    return !items || items.length === 0;
}

const resolveToggleLabel = (isCollapsed: boolean, labels: SidebarProps["labels"]) =>
    isCollapsed ? (labels?.expand ?? "Expand sidebar") : (labels?.collapse ?? "Collapse sidebar");

/**
 * Sidebar is a persistent, collapsible layout rail: it stays in the document flow (no backdrop, no
 * focus trap) and collapses to a fixed-width icon-only rail rather than hiding entirely — unlike
 * `Drawer`, which is a transient overlay. Collapse state is fully controlled by the parent (no
 * cookie/localStorage persistence is built in); see `Sidebar/AGENTS.md` for the `Drawer` comparison.
 */
export const Sidebar: React.FC<Readonly<SidebarProps>> = ({
    items,
    header,
    footer,
    collapsed,
    defaultCollapsed = false,
    onCollapsedChange,
    collapsible = true,
    side = "left",
    width = w("column", 3),
    collapsedWidth = w("gutter", 3),
    className,
    style,
    labels,
    ...rest
}) => {
    const generatedId = useId();
    const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(defaultCollapsed);
    const isControlled = collapsed !== undefined;
    const isCollapsed = isControlled ? collapsed : uncontrolledCollapsed;

    const toggleCollapsed = () => {
        const next = !isCollapsed;
        if (!isControlled) {
            setUncontrolledCollapsed(next);
        }
        onCollapsedChange?.(next);
    };

    return (
        <aside
            className={clsx("sidebar", `sidebar--${side}`, isCollapsed && "sidebar--collapsed", className)}
            style={
                {
                    ...style,
                    "--sidebar-width": resolveLength(width),
                    "--sidebar-collapsed-width": resolveLength(collapsedWidth),
                } as React.CSSProperties
            }
            {...rest}>
            {collapsible || header ? (
                <div className="sidebar__header">
                    {collapsible ? (
                        <button
                            type="button"
                            className="sidebar__toggle"
                            aria-expanded={!isCollapsed}
                            aria-label={resolveToggleLabel(isCollapsed, labels)}
                            onClick={toggleCollapsed}>
                            {side === "left" ? <LuPanelLeft aria-hidden="true" /> : <LuPanelRight aria-hidden="true" />}
                        </button>
                    ) : null}
                    {header ? resolveSlot(header, isCollapsed) : null}
                </div>
            ) : null}
            <nav className="sidebar__nav">
                <ul className="sidebar__group">
                    {items.map((item, index) => {
                        const itemId = resolveId(item, index, generatedId);
                        return (
                            <SidebarItem key={itemId} item={item} itemId={itemId} collapsed={isCollapsed} depth={0} />
                        );
                    })}
                </ul>
            </nav>
            {footer ? <div className="sidebar__footer">{resolveSlot(footer, isCollapsed)}</div> : null}
        </aside>
    );
};
