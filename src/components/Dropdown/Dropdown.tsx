"use client";

import { useEffect, useId, useMemo, useState } from "react";
import clsx from "clsx";
import { useFloating, autoUpdate, offset, flip, shift, type Placement } from "@floating-ui/react-dom";
import { FaCheck } from "react-icons/fa6";
import "./Dropdown.scss";

export type DropdownItem = {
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
};

export type DropdownProps = {
    /** The element that opens the menu on click — typically a `Button` or an icon-only trigger. */
    trigger: React.ReactNode;
    items: DropdownItem[];
    placement?: Placement;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
    style?: React.CSSProperties;
    "data-testid"?: string;
};

type MenuRow =
    | { kind: "separator"; key: string }
    | { kind: "heading"; key: string; label: React.ReactNode }
    | { kind: "item"; key: string; item: DropdownItem }
    | { kind: "checkbox"; key: string; item: DropdownItem }
    | {
          kind: "radio";
          key: string;
          label: React.ReactNode;
          disabled?: boolean;
          selected: boolean;
          onSelect: () => void;
      };

const buildRows = (items: DropdownItem[]): MenuRow[] => {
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
        className={clsx("dropdown__item", {
            "dropdown__item--active": active,
            "dropdown__item--disabled": row.item.disabled,
            "dropdown__item--danger": row.item.danger,
        })}
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={onHover}
        onClick={onActivate}
        onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                onActivate();
            }
        }}>
        {row.item.icon && <span className="dropdown__icon">{row.item.icon}</span>}
        <span className="dropdown__label">{row.item.label}</span>
        {row.item.shortcut && <span className="dropdown__shortcut">{row.item.shortcut}</span>}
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
        className={clsx("dropdown__item", {
            "dropdown__item--active": active,
            "dropdown__item--disabled": row.item.disabled,
        })}
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={onHover}
        onClick={onActivate}
        onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                onActivate();
            }
        }}>
        <span className="dropdown__indicator">{row.item.checked && <FaCheck size={11} aria-hidden="true" />}</span>
        <span className="dropdown__label">{row.item.label}</span>
        {row.item.shortcut && <span className="dropdown__shortcut">{row.item.shortcut}</span>}
    </li>
);

const RadioRow: React.FC<RowProps<Extract<MenuRow, { kind: "radio" }>>> = ({ row, active, onHover, onActivate }) => (
    <li
        role="menuitemradio"
        aria-checked={row.selected}
        aria-disabled={row.disabled}
        tabIndex={-1}
        className={clsx("dropdown__item", {
            "dropdown__item--active": active,
            "dropdown__item--disabled": row.disabled,
        })}
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={onHover}
        onClick={onActivate}
        onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                onActivate();
            }
        }}>
        <span className="dropdown__indicator">{row.selected && <FaCheck size={11} aria-hidden="true" />}</span>
        <span className="dropdown__label">{row.label}</span>
    </li>
);

const renderRow = (
    row: MenuRow,
    index: number,
    activeIndex: number,
    onHoverRow: (i: number) => void,
    onActivateRow: (row: MenuRow) => void,
): React.ReactNode => {
    const active = index === activeIndex;
    const onHover = () => onHoverRow(index);
    const onActivate = () => onActivateRow(row);
    switch (row.kind) {
        case "separator":
            return <li key={row.key} role="separator" className="dropdown__separator" />;
        case "heading":
            return (
                <li key={row.key} className="dropdown__heading">
                    {row.label}
                </li>
            );
        case "checkbox":
            return <CheckboxRow key={row.key} row={row} active={active} onHover={onHover} onActivate={onActivate} />;
        case "radio":
            return <RadioRow key={row.key} row={row} active={active} onHover={onHover} onActivate={onActivate} />;
        default:
            return <ItemRow key={row.key} row={row} active={active} onHover={onHover} onActivate={onActivate} />;
    }
};

// encapsulates all of Dropdown's open/position/navigation state so the component itself stays simple
const useDropdownState = (
    items: DropdownItem[],
    placement: Placement,
    controlledOpen: boolean | undefined,
    onOpenChange?: (open: boolean) => void,
) => {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [triggerEl, setTriggerEl] = useState<HTMLButtonElement | null>(null);
    const [floatingEl, setFloatingEl] = useState<HTMLUListElement | null>(null);

    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? !!controlledOpen : uncontrolledOpen;
    const rows = useMemo(() => buildRows(items), [items]);

    const setOpen = (next: boolean) => {
        if (!isControlled) {
            setUncontrolledOpen(next);
        }
        onOpenChange?.(next);
        if (!next) {
            setActiveIndex(-1);
        }
    };

    const { floatingStyles } = useFloating({
        placement,
        strategy: "absolute",
        whileElementsMounted: autoUpdate,
        middleware: [offset(4), flip(), shift({ padding: 8 })],
        elements: { reference: triggerEl, floating: floatingEl },
    });

    useEffect(() => {
        if (!open) {
            return undefined;
        }
        const handlePointerDown = (e: PointerEvent) => {
            if (triggerEl?.contains(e.target as Node) || floatingEl?.contains(e.target as Node)) {
                return;
            }
            setOpen(false);
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false);
            } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((i) => nextEnabledRowIndex(rows, i, 1));
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((i) => nextEnabledRowIndex(rows, i, -1));
            } else if (e.key === "Enter" || e.key === " ") {
                activateRow(rows[activeIndex]);
                setOpen(false);
            }
        };
        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers are recreated each render; re-binding only on these state values is intentional
    }, [open, triggerEl, floatingEl, rows, activeIndex]);

    const handleTriggerClick = () => setOpen(!open);
    const handleTriggerKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
        }
    };

    const onHoverRow = (index: number) => setActiveIndex(index);
    const onActivateRow = (row: MenuRow) => {
        activateRow(row);
        setOpen(false);
    };

    return {
        open,
        rows,
        activeIndex,
        setTriggerEl,
        setFloatingEl,
        floatingStyles,
        handleTriggerClick,
        handleTriggerKeyDown,
        onHoverRow,
        onActivateRow,
    };
};

/**
 * A menu of actions anchored to a trigger element, opened by click. Use this for action menus —
 * an overflow ("⋮") button, a row of per-item actions, a split-button's secondary options — not for
 * choosing a single value in a form. If what you're building is really "pick one value from a list"
 * (the majority of things people reach for a "dropdown" for), use `Select` instead, or `Combobox`
 * when the list is long enough to need type-ahead filtering. Reach for `ContextMenu` instead when
 * the menu should open on right-click rather than a visible trigger button.
 */
export const Dropdown: React.FC<Readonly<DropdownProps>> = ({
    trigger,
    items,
    placement = "bottom-start",
    open: controlledOpen,
    onOpenChange,
    className,
    style,
    "data-testid": dataTestId,
}) => {
    const menuId = useId();
    const {
        open,
        rows,
        activeIndex,
        setTriggerEl,
        setFloatingEl,
        floatingStyles,
        handleTriggerClick,
        handleTriggerKeyDown,
        onHoverRow,
        onActivateRow,
    } = useDropdownState(items, placement, controlledOpen, onOpenChange);

    return (
        <div className={clsx("dropdown", className)} style={style} data-testid={dataTestId}>
            <button
                ref={setTriggerEl}
                type="button"
                className="dropdown__trigger"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                onClick={handleTriggerClick}
                onKeyDown={handleTriggerKeyDown}>
                {trigger}
            </button>
            {open && (
                <ul id={menuId} role="menu" className="dropdown__list" ref={setFloatingEl} style={floatingStyles}>
                    {rows.map((row, index) => renderRow(row, index, activeIndex, onHoverRow, onActivateRow))}
                </ul>
            )}
        </div>
    );
};
