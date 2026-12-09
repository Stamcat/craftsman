"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { FaMagnifyingGlass } from "react-icons/fa6";
import "./Command.scss";

export type CommandItem = {
    id?: string;
    label: React.ReactNode;
    /** Text matched against the search query. Defaults to `label` when it's a plain string. */
    value?: string;
    icon?: React.ReactNode;
    shortcut?: React.ReactNode;
    disabled?: boolean;
    onSelect?: () => void;
};

export type CommandGroup = {
    id?: string;
    /** Omit for an ungrouped/flat list. */
    heading?: React.ReactNode;
    items: CommandItem[];
};

export type CommandProps = {
    groups: CommandGroup[];
    placeholder?: string;
    /** Shown when no items match the typed query. Default: "No results found." */
    emptyMessage?: string;
    autoFocus?: boolean;
    className?: string;
    style?: React.CSSProperties;
    "data-testid"?: string;
};

type CommandRow =
    | { kind: "heading"; key: string; label: React.ReactNode }
    | { kind: "separator"; key: string }
    | { kind: "item"; key: string; item: CommandItem };

const itemText = (item: CommandItem): string =>
    (item.value ?? (typeof item.label === "string" ? item.label : "")).toLowerCase();

// flattens groups into a single row list, filtering items by query and dropping groups left empty by the filter
function buildFilteredRows(groups: CommandGroup[], query: string): CommandRow[] {
    const needle = query.trim().toLowerCase();
    const rows: CommandRow[] = [];
    groups.forEach((group, groupIndex) => {
        const matches = group.items.filter((item) => !needle || itemText(item).includes(needle));
        if (matches.length === 0) {
            return;
        }
        if (rows.length > 0) {
            rows.push({ kind: "separator", key: `separator-${groupIndex}` });
        }
        if (group.heading) {
            rows.push({ kind: "heading", key: group.id ?? `heading-${groupIndex}`, label: group.heading });
        }
        matches.forEach((item, itemIndex) => {
            rows.push({ kind: "item", key: item.id ?? `${groupIndex}-${itemIndex}`, item });
        });
    });
    return rows;
}

function isRowSelectable(row: CommandRow | undefined): row is Extract<CommandRow, { kind: "item" }> {
    return row?.kind === "item" && !row.item.disabled;
}

// finds the next selectable item row in `direction` (1 or -1), or returns `from` if there is none
function nextSelectableIndex(rows: CommandRow[], from: number, direction: 1 | -1): number {
    for (let next = from + direction; next >= 0 && next < rows.length; next += direction) {
        if (isRowSelectable(rows[next])) {
            return next;
        }
    }
    return from;
}

// encapsulates all of Command's filter/navigation state so the component itself stays simple
const useCommandState = (groups: CommandGroup[]) => {
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(-1);

    const rows = useMemo(() => buildFilteredRows(groups, query), [groups, query]);

    // re-targets the active row during render (not an effect) whenever filtering changes the row list
    const [syncedRows, setSyncedRows] = useState(rows);
    if (rows !== syncedRows) {
        setSyncedRows(rows);
        setActiveIndex(isRowSelectable(rows[activeIndex]) ? activeIndex : nextSelectableIndex(rows, -1, 1));
    }

    const selectRow = (row: CommandRow) => {
        if (row.kind === "item" && !row.item.disabled) {
            row.item.onSelect?.();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((i) => nextSelectableIndex(rows, i, 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((i) => nextSelectableIndex(rows, i, -1));
        } else if (e.key === "Enter") {
            e.preventDefault();
            const row = rows[activeIndex];
            if (row) {
                selectRow(row);
            }
        }
    };

    return { query, setQuery, rows, activeIndex, setActiveIndex, selectRow, handleKeyDown };
};

/**
 * A searchable command palette: type to filter grouped items, then pick one with the keyboard
 * (arrow keys + Enter) or mouse. Render it inside `Modal` for a classic "⌘K" command dialog.
 */
export const Command: React.FC<Readonly<CommandProps>> = ({
    groups,
    placeholder = "Type a command or search...",
    emptyMessage = "No results found.",
    autoFocus = true,
    className,
    style,
    "data-testid": dataTestId,
}) => {
    const inputId = useId();
    const listId = `${inputId}-listbox`;
    const inputRef = useRef<HTMLInputElement>(null);
    const { query, setQuery, rows, activeIndex, setActiveIndex, selectRow, handleKeyDown } = useCommandState(groups);

    useEffect(() => {
        if (autoFocus) {
            inputRef.current?.focus();
        }
        // runs once on mount only; autoFocus is a mount-time behavior, not something to re-apply on every change
        // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally mount-only, see comment above
    }, []);

    return (
        <div className={clsx("command", className)} style={style} data-testid={dataTestId}>
            <div className="command__input-wrapper">
                <FaMagnifyingGlass size={14} className="command__search-icon" aria-hidden="true" />
                <input
                    id={inputId}
                    ref={inputRef}
                    className="command__input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    autoComplete="off"
                />
            </div>
            <ul id={listId} role="listbox" className="command__list">
                {rows.length === 0 && <li className="command__empty">{emptyMessage}</li>}
                {rows.map((row, index) => {
                    if (row.kind === "separator") {
                        return <li key={row.key} role="separator" className="command__separator" />; // NOSONAR: list-internal divider inside a listbox, not a document thematic break
                    }
                    if (row.kind === "heading") {
                        return (
                            <li // NOSONAR: group label inside a listbox, not a document heading
                                key={row.key}
                                role="heading"
                                aria-level={2}
                                className="command__heading">
                                {row.label}
                            </li>
                        );
                    }
                    const isActive = index === activeIndex;
                    return (
                        <li
                            key={row.key}
                            role="option"
                            aria-selected={isActive}
                            aria-disabled={row.item.disabled}
                            className={clsx("command__item", {
                                "command__item--active": isActive,
                                "command__item--disabled": row.item.disabled,
                            })}
                            onMouseDown={(e) => e.preventDefault()}
                            onMouseEnter={() => !row.item.disabled && setActiveIndex(index)}
                            onClick={() => selectRow(row)}
                            // keyboard selection is driven by the input's onKeyDown; this only satisfies a11y linting since focus never moves here
                            tabIndex={-1}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    selectRow(row);
                                }
                            }}>
                            {row.item.icon && <span className="command__icon">{row.item.icon}</span>}
                            <span className="command__label">{row.item.label}</span>
                            {row.item.shortcut && <span className="command__shortcut">{row.item.shortcut}</span>}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};
