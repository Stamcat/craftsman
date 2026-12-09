"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { useFloating, autoUpdate, offset, flip, shift, type VirtualElement } from "@floating-ui/react-dom";
import { FaCheck, FaChevronRight } from "react-icons/fa6";
import "./ContextMenu.scss";

export type ContextMenuItem = {
    id?: string;
    label?: React.ReactNode;
    icon?: React.ReactNode;
    /** Right-aligned keyboard hint text, e.g. "⌘C". Purely decorative — wire up the real shortcut yourself. */
    shortcut?: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
    /** Styles the item (e.g. "Delete") in the error color. */
    danger?: boolean;
    /** Renders a divider in place of a selectable item; all other fields on this entry are ignored. */
    separator?: boolean;
    /** Renders a non-interactive section heading using `label`; all other fields on this entry are ignored. */
    heading?: boolean;
    /** Renders as a checkbox item when paired with `onCheckedChange`. Toggling keeps the menu open. */
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    /** Renders an exclusive-choice radio group in place of this entry. Selecting an option keeps the menu open. */
    radioGroup?: {
        value: string;
        onValueChange: (value: string) => void;
        options: { value: string; label: React.ReactNode; disabled?: boolean }[];
    };
    /** Nested items rendered as a one-level-deep submenu that opens on hover, ArrowRight, or Enter. */
    items?: ContextMenuItem[];
};

export type ContextMenuProps = {
    children: React.ReactNode;
    items: ContextMenuItem[];
    className?: string;
    style?: React.CSSProperties;
    "data-testid"?: string;
};

type MenuRow =
    | { kind: "separator"; key: string }
    | { kind: "heading"; key: string; label: React.ReactNode }
    | { kind: "item"; key: string; item: ContextMenuItem }
    | { kind: "checkbox"; key: string; item: ContextMenuItem }
    | {
          kind: "radio";
          key: string;
          label: React.ReactNode;
          disabled?: boolean;
          selected: boolean;
          onSelect: () => void;
      }
    | { kind: "submenu"; key: string; item: ContextMenuItem };

const buildRows = (items: ContextMenuItem[]): MenuRow[] => {
    const rows: MenuRow[] = [];
    items.forEach((item, index) => {
        const key = item.id ?? String(index);
        if (item.separator) {
            rows.push({ kind: "separator", key });
        } else if (item.heading) {
            rows.push({ kind: "heading", key, label: item.label });
        } else if (item.radioGroup) {
            const group = item.radioGroup;
            group.options.forEach((opt) => {
                rows.push({
                    kind: "radio",
                    key: `${key}-${opt.value}`,
                    label: opt.label,
                    disabled: opt.disabled,
                    selected: opt.value === group.value,
                    onSelect: () => group.onValueChange(opt.value),
                });
            });
        } else if (item.onCheckedChange) {
            rows.push({ kind: "checkbox", key, item });
        } else if (item.items) {
            rows.push({ kind: "submenu", key, item });
        } else {
            rows.push({ kind: "item", key, item });
        }
    });
    return rows;
};

const isRowDisabled = (row: MenuRow): boolean => {
    if (row.kind === "separator" || row.kind === "heading") {
        return true;
    }
    if (row.kind === "radio") {
        return !!row.disabled;
    }
    return !!row.item.disabled;
};

// finds the next enabled, non-separator/heading row index in `direction` (1 or -1), or returns `from` if there is none
const nextEnabledRowIndex = (rows: MenuRow[], from: number, direction: 1 | -1) => {
    for (let next = from + direction; next >= 0 && next < rows.length; next += direction) {
        if (!isRowDisabled(rows[next])) {
            return next;
        }
    }
    return from;
};

const activateRow = (row: MenuRow | undefined) => {
    if (!row || isRowDisabled(row)) {
        return;
    }
    if (row.kind === "item") {
        row.item.onClick?.();
    } else if (row.kind === "checkbox") {
        row.item.onCheckedChange?.(!row.item.checked);
    } else if (row.kind === "radio") {
        row.onSelect();
    }
};

const virtualElementAt = (x: number, y: number): VirtualElement => ({
    getBoundingClientRect: () => new DOMRect(x, y, 0, 0),
});

type RowProps<T extends MenuRow> = {
    row: T;
    active: boolean;
    onHover: () => void;
    onActivate: () => void;
};

const ItemRow: React.FC<RowProps<Extract<MenuRow, { kind: "item" }>>> = ({ row, active, onHover, onActivate }) => (
    <li
        role="menuitem"
        aria-disabled={row.item.disabled}
        tabIndex={-1}
        className={clsx("context-menu__item", {
            "context-menu__item--active": active,
            "context-menu__item--disabled": row.item.disabled,
            "context-menu__item--danger": row.item.danger,
        })}
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={onHover}
        onClick={onActivate}
        onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                onActivate();
            }
        }}>
        {row.item.icon && <span className="context-menu__icon">{row.item.icon}</span>}
        <span className="context-menu__label">{row.item.label}</span>
        {row.item.shortcut && <span className="context-menu__shortcut">{row.item.shortcut}</span>}
    </li>
);

const CheckboxRow: React.FC<RowProps<Extract<MenuRow, { kind: "checkbox" }>>> = ({
    row,
    active,
    onHover,
    onActivate,
}) => (
    <li
        role="menuitemcheckbox"
        aria-checked={row.item.checked}
        aria-disabled={row.item.disabled}
        tabIndex={-1}
        className={clsx("context-menu__item", {
            "context-menu__item--active": active,
            "context-menu__item--disabled": row.item.disabled,
        })}
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={onHover}
        onClick={onActivate}
        onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                onActivate();
            }
        }}>
        <span className="context-menu__indicator">{row.item.checked && <FaCheck size={11} aria-hidden="true" />}</span>
        <span className="context-menu__label">{row.item.label}</span>
        {row.item.shortcut && <span className="context-menu__shortcut">{row.item.shortcut}</span>}
    </li>
);

const RadioRow: React.FC<RowProps<Extract<MenuRow, { kind: "radio" }>>> = ({ row, active, onHover, onActivate }) => (
    <li
        role="menuitemradio"
        aria-checked={row.selected}
        aria-disabled={row.disabled}
        tabIndex={-1}
        className={clsx("context-menu__item", {
            "context-menu__item--active": active,
            "context-menu__item--disabled": row.disabled,
        })}
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={onHover}
        onClick={onActivate}
        onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                onActivate();
            }
        }}>
        <span className="context-menu__indicator">{row.selected && <FaCheck size={11} aria-hidden="true" />}</span>
        <span className="context-menu__label">{row.label}</span>
    </li>
);

type SubmenuRowProps = {
    row: Extract<MenuRow, { kind: "submenu" }>;
    active: boolean;
    open: boolean;
    onHover: () => void;
    subRows: MenuRow[];
    subActiveIndex: number;
    onHoverSub: (index: number) => void;
    onActivateSub: (row: MenuRow) => void;
};

const SubmenuRow: React.FC<SubmenuRowProps> = ({
    row,
    active,
    open,
    onHover,
    subRows,
    subActiveIndex,
    onHoverSub,
    onActivateSub,
}) => {
    const menuId = useId();
    const [triggerEl, setTriggerEl] = useState<HTMLLIElement | null>(null);
    const [floatingEl, setFloatingEl] = useState<HTMLUListElement | null>(null);
    const { floatingStyles } = useFloating({
        placement: "right-start",
        strategy: "fixed",
        whileElementsMounted: autoUpdate,
        middleware: [offset(2), flip(), shift({ padding: 8 })],
        elements: { reference: triggerEl, floating: floatingEl },
    });

    return (
        <li
            ref={setTriggerEl}
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-disabled={row.item.disabled}
            tabIndex={-1}
            className={clsx("context-menu__item", {
                "context-menu__item--active": active,
                "context-menu__item--disabled": row.item.disabled,
            })}
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={onHover}>
            {row.item.icon && <span className="context-menu__icon">{row.item.icon}</span>}
            <span className="context-menu__label">{row.item.label}</span>
            <FaChevronRight size={10} className="context-menu__caret" aria-hidden="true" />
            {open && (
                <ContextMenuRows
                    menuId={menuId}
                    rows={subRows}
                    activeIndex={subActiveIndex}
                    onListEl={setFloatingEl}
                    floatingStyles={floatingStyles}
                    onHoverRow={onHoverSub}
                    onActivateRow={onActivateSub}
                />
            )}
        </li>
    );
};

type ContextMenuRowsProps = {
    menuId: string;
    rows: MenuRow[];
    activeIndex: number;
    onListEl: (el: HTMLUListElement | null) => void;
    floatingStyles: React.CSSProperties;
    onHoverRow: (index: number) => void;
    onActivateRow: (row: MenuRow) => void;
    openSubmenuIndex?: number | null;
    subRows?: MenuRow[];
    subActiveIndex?: number;
    onHoverSub?: (index: number) => void;
    onActivateSub?: (row: MenuRow) => void;
};

const renderRow = (row: MenuRow, index: number, props: ContextMenuRowsProps): React.ReactNode => {
    const active = index === props.activeIndex;
    const onHover = () => props.onHoverRow(index);
    const onActivate = () => props.onActivateRow(row);
    switch (row.kind) {
        case "separator":
            return <li key={row.key} role="separator" className="context-menu__separator" />;
        case "heading":
            return (
                <li key={row.key} className="context-menu__heading">
                    {row.label}
                </li>
            );
        case "checkbox":
            return <CheckboxRow key={row.key} row={row} active={active} onHover={onHover} onActivate={onActivate} />;
        case "radio":
            return <RadioRow key={row.key} row={row} active={active} onHover={onHover} onActivate={onActivate} />;
        case "submenu":
            return (
                <SubmenuRow
                    key={row.key}
                    row={row}
                    active={active}
                    open={index === props.openSubmenuIndex}
                    onHover={onHover}
                    subRows={props.subRows ?? []}
                    subActiveIndex={props.subActiveIndex ?? -1}
                    onHoverSub={props.onHoverSub ?? (() => undefined)}
                    onActivateSub={props.onActivateSub ?? (() => undefined)}
                />
            );
        default:
            return <ItemRow key={row.key} row={row} active={active} onHover={onHover} onActivate={onActivate} />;
    }
};

const ContextMenuRows: React.FC<ContextMenuRowsProps> = (props) => {
    const { menuId, rows, onListEl, floatingStyles } = props;
    return (
        <ul id={menuId} role="menu" className="context-menu__list" ref={onListEl} style={floatingStyles}>
            {rows.map((row, index) => renderRow(row, index, props))}
        </ul>
    );
};

// encapsulates all of ContextMenu's open/position/navigation state so the component itself stays simple
const useContextMenuState = (items: ContextMenuItem[]) => {
    const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
    const [rootActiveIndex, setRootActiveIndex] = useState(-1);
    const [openSubmenuIndex, setOpenSubmenuIndex] = useState<number | null>(null);
    const [subActiveIndex, setSubActiveIndex] = useState(-1);
    const [floatingEl, setFloatingEl] = useState<HTMLUListElement | null>(null);
    const open = point !== null;

    const rootRows = useMemo(() => buildRows(items), [items]);
    const submenuItem = openSubmenuIndex !== null ? rootRows[openSubmenuIndex] : undefined;
    const subRows = useMemo(
        () => (submenuItem?.kind === "submenu" ? buildRows(submenuItem.item.items ?? []) : []),
        [submenuItem],
    );

    const referenceEl = useMemo(() => (point ? virtualElementAt(point.x, point.y) : null), [point]);
    const { floatingStyles } = useFloating({
        placement: "right-start",
        strategy: "fixed",
        whileElementsMounted: autoUpdate,
        middleware: [flip(), shift({ padding: 8 })],
        elements: { reference: referenceEl, floating: floatingEl },
    });

    const close = () => {
        setPoint(null);
        setRootActiveIndex(-1);
        setOpenSubmenuIndex(null);
        setSubActiveIndex(-1);
    };

    const openSubmenuAt = (index: number) => {
        const row = rootRows[index];
        if (row?.kind !== "submenu" || row.item.disabled) {
            return;
        }
        setOpenSubmenuIndex(index);
        setSubActiveIndex(nextEnabledRowIndex(buildRows(row.item.items ?? []), -1, 1));
    };

    const handleRootKeyDown = (e: KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setRootActiveIndex((i) => nextEnabledRowIndex(rootRows, i, 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setRootActiveIndex((i) => nextEnabledRowIndex(rootRows, i, -1));
        } else if (e.key === "ArrowRight") {
            openSubmenuAt(rootActiveIndex);
        } else if (e.key === "Enter" || e.key === " ") {
            const row = rootRows[rootActiveIndex];
            if (row?.kind === "submenu") {
                openSubmenuAt(rootActiveIndex);
            } else {
                activateRow(row);
                close();
            }
        } else if (e.key === "Escape") {
            close();
        }
    };

    const handleSubmenuKeyDown = (e: KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSubActiveIndex((i) => nextEnabledRowIndex(subRows, i, 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSubActiveIndex((i) => nextEnabledRowIndex(subRows, i, -1));
        } else if (e.key === "ArrowLeft" || e.key === "Escape") {
            setOpenSubmenuIndex(null);
            setSubActiveIndex(-1);
        } else if (e.key === "Enter" || e.key === " ") {
            activateRow(subRows[subActiveIndex]);
            close();
        }
    };

    useEffect(() => {
        if (!open) {
            return undefined;
        }
        const handlePointerDown = (e: PointerEvent) => {
            if (floatingEl?.contains(e.target as Node)) {
                return;
            }
            close();
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (openSubmenuIndex !== null) {
                handleSubmenuKeyDown(e);
            } else {
                handleRootKeyDown(e);
            }
        };
        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers are recreated each render; re-binding only on these state values is intentional
    }, [open, floatingEl, rootRows, subRows, rootActiveIndex, subActiveIndex, openSubmenuIndex]);

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
        setPoint({ x: e.clientX, y: e.clientY });
        setRootActiveIndex(-1);
        setOpenSubmenuIndex(null);
        setSubActiveIndex(-1);
    };

    const onHoverRoot = (index: number) => {
        setRootActiveIndex(index);
        if (rootRows[index]?.kind === "submenu") {
            openSubmenuAt(index);
        } else {
            setOpenSubmenuIndex(null);
        }
    };

    const onActivateRoot = (row: MenuRow) => {
        if (row.kind === "submenu") {
            openSubmenuAt(rootRows.indexOf(row));
            return;
        }
        activateRow(row);
        close();
    };

    const onActivateSub = (row: MenuRow) => {
        activateRow(row);
        close();
    };

    return {
        open,
        rootRows,
        rootActiveIndex,
        openSubmenuIndex,
        subRows,
        subActiveIndex,
        setFloatingEl,
        floatingStyles,
        handleContextMenu,
        onHoverRoot,
        onActivateRoot,
        onHoverSub: setSubActiveIndex,
        onActivateSub,
    };
};

/**
 * Wraps `children` with a right-click menu anchored to the cursor position. Supports plain items,
 * checkboxes, radio groups, headings, separators, icons, shortcuts, and one level of submenu nesting.
 * Not for a menu anchored to a fixed trigger element (e.g. a "⋮" button) — compose `Popover` for that instead.
 */
export const ContextMenu: React.FC<ContextMenuProps> = ({
    children,
    items,
    className,
    style,
    "data-testid": dataTestId,
}) => {
    const menuId = useId();
    const containerRef = useRef<HTMLDivElement>(null);
    const {
        open,
        rootRows,
        rootActiveIndex,
        openSubmenuIndex,
        subRows,
        subActiveIndex,
        setFloatingEl,
        floatingStyles,
        handleContextMenu,
        onHoverRoot,
        onActivateRoot,
        onHoverSub,
        onActivateSub,
    } = useContextMenuState(items);

    return (
        <div
            ref={containerRef}
            className={clsx("context-menu", className)}
            style={style}
            data-testid={dataTestId}
            onContextMenu={handleContextMenu}>
            {children}
            {open && (
                <ContextMenuRows
                    menuId={menuId}
                    rows={rootRows}
                    activeIndex={rootActiveIndex}
                    onListEl={setFloatingEl}
                    floatingStyles={floatingStyles}
                    onHoverRow={onHoverRoot}
                    onActivateRow={onActivateRoot}
                    openSubmenuIndex={openSubmenuIndex}
                    subRows={subRows}
                    subActiveIndex={subActiveIndex}
                    onHoverSub={onHoverSub}
                    onActivateSub={onActivateSub}
                />
            )}
        </div>
    );
};
