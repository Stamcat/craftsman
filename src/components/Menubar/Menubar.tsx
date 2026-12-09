"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { useFloating, autoUpdate, offset, flip, shift } from "@floating-ui/react-dom";
import { FaCheck, FaChevronRight } from "react-icons/fa6";
import "./Menubar.scss";

export type MenubarItem = {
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
    items?: MenubarItem[];
};

export type MenubarMenu = {
    id?: string;
    label: React.ReactNode;
    items: MenubarItem[];
    disabled?: boolean;
};

export type MenubarProps = {
    menus: MenubarMenu[];
    className?: string;
    style?: React.CSSProperties;
    "data-testid"?: string;
};

type MenuRow =
    | { kind: "separator"; key: string }
    | { kind: "heading"; key: string; label: React.ReactNode }
    | { kind: "item"; key: string; item: MenubarItem }
    | { kind: "checkbox"; key: string; item: MenubarItem }
    | {
          kind: "radio";
          key: string;
          label: React.ReactNode;
          disabled?: boolean;
          selected: boolean;
          onSelect: () => void;
      }
    | { kind: "submenu"; key: string; item: MenubarItem };

const buildRows = (items: MenubarItem[]): MenuRow[] => {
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
        className={clsx("menubar__item", {
            "menubar__item--active": active,
            "menubar__item--disabled": row.item.disabled,
            "menubar__item--danger": row.item.danger,
        })}
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={onHover}
        onClick={onActivate}
        onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                onActivate();
            }
        }}>
        {row.item.icon && <span className="menubar__icon">{row.item.icon}</span>}
        <span className="menubar__label">{row.item.label}</span>
        {row.item.shortcut && <span className="menubar__shortcut">{row.item.shortcut}</span>}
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
        className={clsx("menubar__item", {
            "menubar__item--active": active,
            "menubar__item--disabled": row.item.disabled,
        })}
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={onHover}
        onClick={onActivate}
        onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                onActivate();
            }
        }}>
        <span className="menubar__indicator">{row.item.checked && <FaCheck size={11} aria-hidden="true" />}</span>
        <span className="menubar__label">{row.item.label}</span>
        {row.item.shortcut && <span className="menubar__shortcut">{row.item.shortcut}</span>}
    </li>
);

const RadioRow: React.FC<RowProps<Extract<MenuRow, { kind: "radio" }>>> = ({ row, active, onHover, onActivate }) => (
    <li
        role="menuitemradio"
        aria-checked={row.selected}
        aria-disabled={row.disabled}
        tabIndex={-1}
        className={clsx("menubar__item", {
            "menubar__item--active": active,
            "menubar__item--disabled": row.disabled,
        })}
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={onHover}
        onClick={onActivate}
        onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                onActivate();
            }
        }}>
        <span className="menubar__indicator">{row.selected && <FaCheck size={11} aria-hidden="true" />}</span>
        <span className="menubar__label">{row.label}</span>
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
            className={clsx("menubar__item", {
                "menubar__item--active": active,
                "menubar__item--disabled": row.item.disabled,
            })}
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={onHover}>
            {row.item.icon && <span className="menubar__icon">{row.item.icon}</span>}
            <span className="menubar__label">{row.item.label}</span>
            <FaChevronRight size={10} className="menubar__caret" aria-hidden="true" />
            {open && (
                <MenuRows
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

type MenuRowsProps = {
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

const renderRow = (row: MenuRow, index: number, props: MenuRowsProps): React.ReactNode => {
    const active = index === props.activeIndex;
    const onHover = () => props.onHoverRow(index);
    const onActivate = () => props.onActivateRow(row);
    switch (row.kind) {
        case "separator":
            return <li key={row.key} role="separator" className="menubar__separator" />;
        case "heading":
            return (
                <li key={row.key} className="menubar__heading">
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

const MenuRows: React.FC<MenuRowsProps> = (props) => {
    const { menuId, rows, onListEl, floatingStyles } = props;
    return (
        <ul id={menuId} role="menu" className="menubar__list" ref={onListEl} style={floatingStyles}>
            {rows.map((row, index) => renderRow(row, index, props))}
        </ul>
    );
};

// encapsulates all of Menubar's open/focus/navigation state across the row of top-level menus
const useMenubarState = (menus: MenubarMenu[]) => {
    const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
    const [focusedMenuIndex, setFocusedMenuIndex] = useState(0);
    const [rootActiveIndex, setRootActiveIndex] = useState(-1);
    const [openSubmenuIndex, setOpenSubmenuIndex] = useState<number | null>(null);
    const [subActiveIndex, setSubActiveIndex] = useState(-1);
    const [triggerEls, setTriggerEls] = useState<Record<number, HTMLButtonElement | null>>({});
    const [floatingEl, setFloatingEl] = useState<HTMLUListElement | null>(null);

    const openMenu = openMenuIndex !== null ? menus[openMenuIndex] : undefined;
    const rootRows = useMemo(() => buildRows(openMenu?.items ?? []), [openMenu]);
    const submenuItem = openSubmenuIndex !== null ? rootRows[openSubmenuIndex] : undefined;
    const subRows = useMemo(
        () => (submenuItem?.kind === "submenu" ? buildRows(submenuItem.item.items ?? []) : []),
        [submenuItem],
    );

    const { floatingStyles } = useFloating({
        placement: "bottom-start",
        strategy: "absolute",
        whileElementsMounted: autoUpdate,
        middleware: [offset(4), flip(), shift({ padding: 8 })],
        elements: { reference: openMenuIndex !== null ? triggerEls[openMenuIndex] : null, floating: floatingEl },
    });

    const closeMenu = () => {
        setOpenMenuIndex(null);
        setRootActiveIndex(-1);
        setOpenSubmenuIndex(null);
        setSubActiveIndex(-1);
    };

    const openMenuAt = (index: number) => {
        if (menus[index]?.disabled) {
            return;
        }
        setOpenMenuIndex(index);
        setFocusedMenuIndex(index);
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

    const nextEnabledMenuIndex = (from: number, direction: 1 | -1) => {
        for (let step = 1; step <= menus.length; step += 1) {
            const next = (from + direction * step + menus.length) % menus.length;
            if (!menus[next]?.disabled) {
                return next;
            }
        }
        return from;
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
            closeMenu();
        }
    };

    const handleRootKeyDown = (e: KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setRootActiveIndex((i) => nextEnabledRowIndex(rootRows, i, 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setRootActiveIndex((i) => nextEnabledRowIndex(rootRows, i, -1));
        } else if (e.key === "ArrowRight") {
            e.preventDefault();
            const row = rootRows[rootActiveIndex];
            if (row?.kind === "submenu") {
                openSubmenuAt(rootActiveIndex);
            } else if (openMenuIndex !== null) {
                openMenuAt(nextEnabledMenuIndex(openMenuIndex, 1));
            }
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            if (openMenuIndex !== null) {
                openMenuAt(nextEnabledMenuIndex(openMenuIndex, -1));
            }
        } else if (e.key === "Enter" || e.key === " ") {
            const row = rootRows[rootActiveIndex];
            if (row?.kind === "submenu") {
                openSubmenuAt(rootActiveIndex);
            } else {
                activateRow(row);
                closeMenu();
            }
        } else if (e.key === "Escape") {
            closeMenu();
        }
    };

    useEffect(() => {
        if (openMenuIndex === null) {
            return undefined;
        }
        const handlePointerDown = (e: PointerEvent) => {
            const trigger = triggerEls[openMenuIndex];
            if (trigger?.contains(e.target as Node) || floatingEl?.contains(e.target as Node)) {
                return;
            }
            closeMenu();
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
    }, [openMenuIndex, triggerEls, floatingEl, rootRows, subRows, rootActiveIndex, subActiveIndex, openSubmenuIndex]);

    // ref callbacks must keep a stable identity per index, otherwise React treats each render's new
    // function as a new ref and cycles it null -> element -> null forever, looping state updates
    const triggerElCallbacks = useRef(new Map<number, (el: HTMLButtonElement | null) => void>());
    const setTriggerEl = (index: number) => {
        let callback = triggerElCallbacks.current.get(index);
        if (!callback) {
            callback = (el) => setTriggerEls((prev) => (prev[index] === el ? prev : { ...prev, [index]: el }));
            triggerElCallbacks.current.set(index, callback);
        }
        return callback;
    };

    const handleTriggerClick = (index: number) => {
        if (openMenuIndex === index) {
            closeMenu();
        } else {
            openMenuAt(index);
        }
    };

    const handleTriggerMouseEnter = (index: number) => {
        setFocusedMenuIndex(index);
        // only "follows the mouse" once a menu is already open — otherwise hovering shouldn't open one
        if (openMenuIndex !== null && openMenuIndex !== index) {
            openMenuAt(index);
        }
    };

    const handleTriggerKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            openMenuAt(index);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            openMenuAt(index);
            setRootActiveIndex(
                nextEnabledRowIndex(
                    buildRows(menus[index]?.items ?? []),
                    buildRows(menus[index]?.items ?? []).length,
                    -1,
                ),
            );
        } else if (e.key === "ArrowRight") {
            e.preventDefault();
            setFocusedMenuIndex(nextEnabledMenuIndex(index, 1));
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            setFocusedMenuIndex(nextEnabledMenuIndex(index, -1));
        }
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
        closeMenu();
    };

    const onActivateSub = (row: MenuRow) => {
        activateRow(row);
        closeMenu();
    };

    return {
        openMenuIndex,
        focusedMenuIndex,
        rootRows,
        rootActiveIndex,
        openSubmenuIndex,
        subRows,
        subActiveIndex,
        floatingStyles,
        setTriggerEl,
        setFloatingEl,
        handleTriggerClick,
        handleTriggerMouseEnter,
        handleTriggerKeyDown,
        onHoverRoot,
        onActivateRoot,
        onHoverSub: setSubActiveIndex,
        onActivateSub,
    };
};

/**
 * A visually persistent, horizontal row of menus (File/Edit/View-style), common in desktop
 * applications, for quick access to a consistent set of commands. Each entry in `menus` renders a
 * trigger button plus its own click-opened menu; only one menu is open at a time, hovering another
 * trigger while a menu is open switches straight to it, and arrow keys move between triggers/menus.
 * Supports the same item shapes as `ContextMenu` (items, checkboxes, radio groups, headings,
 * separators, icons, shortcuts, and one level of submenu nesting). Use `Dropdown` instead for a
 * single action menu anchored to one trigger, not a row of several.
 */
export const Menubar: React.FC<Readonly<MenubarProps>> = ({ menus, className, style, "data-testid": dataTestId }) => {
    const menuId = useId();
    const {
        openMenuIndex,
        focusedMenuIndex,
        rootRows,
        rootActiveIndex,
        openSubmenuIndex,
        subRows,
        subActiveIndex,
        floatingStyles,
        setTriggerEl,
        setFloatingEl,
        handleTriggerClick,
        handleTriggerMouseEnter,
        handleTriggerKeyDown,
        onHoverRoot,
        onActivateRoot,
        onHoverSub,
        onActivateSub,
    } = useMenubarState(menus);

    return (
        <div role="menubar" className={clsx("menubar", className)} style={style} data-testid={dataTestId}>
            {menus.map((menu, index) => {
                const open = openMenuIndex === index;
                return (
                    <div key={menu.id ?? index} className="menubar__menu">
                        <button
                            ref={setTriggerEl(index)}
                            type="button"
                            role="menuitem"
                            className={clsx("menubar__trigger", { "menubar__trigger--open": open })}
                            aria-haspopup="menu"
                            aria-expanded={open}
                            aria-controls={open ? menuId : undefined}
                            aria-disabled={menu.disabled}
                            tabIndex={focusedMenuIndex === index ? 0 : -1}
                            disabled={menu.disabled}
                            onClick={() => handleTriggerClick(index)}
                            onMouseEnter={() => handleTriggerMouseEnter(index)}
                            onKeyDown={(e) => handleTriggerKeyDown(index, e)}>
                            {menu.label}
                        </button>
                        {open && (
                            <MenuRows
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
            })}
        </div>
    );
};
