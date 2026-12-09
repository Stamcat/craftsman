"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { useFloating, autoUpdate, offset, flip, shift } from "@floating-ui/react-dom";
import { FaChevronDown, FaCheck, FaX } from "react-icons/fa6";
import { InputWrapper, type LabeledInput } from "../Input/InputWrapper";
import { isEmpty } from "../../utilities/validations";
import "./Combobox.scss";

export type ComboboxOption = {
    value: string;
    label: string;
    disabled?: boolean;
};

export type ComboboxProps = LabeledInput & {
    id?: string;
    options: ComboboxOption[];
    /** Selected option's value. Pass null/undefined for no selection. */
    value?: string | null;
    onChange?: (value: string | null) => void;
    placeholder?: string;
    /** Shown when no options match the typed query. Default: "No results found." */
    emptyMessage?: string;
    disabled?: boolean;
    className?: string;
    style?: React.CSSProperties;
};

// finds the next enabled option index in `direction` (1 or -1), or returns `from` if there is none
const nextEnabledIndex = (options: ComboboxOption[], from: number, direction: 1 | -1) => {
    for (let next = from + direction; next >= 0 && next < options.length; next += direction) {
        if (!options[next].disabled) {
            return next;
        }
    }
    return from;
};

type ComboboxListboxProps = {
    listId: string;
    options: ComboboxOption[];
    selectedValue: string | null;
    activeIndex: number;
    emptyMessage: string;
    floatingRef: React.Ref<HTMLUListElement>;
    floatingStyles: React.CSSProperties;
    onHoverOption: (index: number) => void;
    onSelectOption: (option: ComboboxOption) => void;
};

const ComboboxListbox: React.FC<ComboboxListboxProps> = ({
    listId,
    options,
    selectedValue,
    activeIndex,
    emptyMessage,
    floatingRef,
    floatingStyles,
    onHoverOption,
    onSelectOption,
}) => (
    <ul id={listId} role="listbox" className="combobox__list" ref={floatingRef} style={floatingStyles}>
        {options.length === 0 && <li className="combobox__empty">{emptyMessage}</li>}
        {options.map((opt, index) => {
            const isSelected = opt.value === selectedValue;
            return (
                <li
                    key={opt.value}
                    id={`${listId}-option-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={opt.disabled}
                    className={clsx("combobox__option", {
                        "combobox__option--active": index === activeIndex,
                        "combobox__option--selected": isSelected,
                        "combobox__option--disabled": opt.disabled,
                    })}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => onHoverOption(index)}
                    onClick={() => onSelectOption(opt)}
                    // keyboard selection is driven by the input's onKeyDown; this only satisfies a11y linting since focus never moves here
                    tabIndex={-1}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            onSelectOption(opt);
                        }
                    }}>
                    <span>{opt.label}</span>
                    {isSelected && <FaCheck size={12} aria-hidden="true" />}
                </li>
            );
        })}
    </ul>
);

// encapsulates all of Combobox's selection/filter/open-state logic so the component itself stays simple
const useComboboxState = (
    options: ComboboxOption[],
    value: string | null | undefined,
    onChange?: (value: string | null) => void,
) => {
    const isControlled = value !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState<string | null>(null);
    const selectedValue = isControlled ? value : uncontrolledValue;
    const selectedOption = options.find((opt) => opt.value === selectedValue) ?? null;

    const [query, setQuery] = useState(selectedOption?.label ?? "");
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [referenceEl, setReferenceEl] = useState<HTMLSpanElement | null>(null);
    const [floatingEl, setFloatingEl] = useState<HTMLUListElement | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // adjusts the displayed text when the selection changes from outside, during render rather than an effect
    const [syncedValue, setSyncedValue] = useState(selectedValue);
    if (selectedValue !== syncedValue) {
        setSyncedValue(selectedValue);
        setQuery(selectedOption?.label ?? "");
    }

    const { floatingStyles } = useFloating({
        placement: "bottom-start",
        strategy: "absolute",
        whileElementsMounted: autoUpdate,
        middleware: [offset(4), flip(), shift()],
        elements: { reference: referenceEl, floating: floatingEl },
    });

    const filteredOptions = useMemo(() => {
        if (isEmpty(query) || query === selectedOption?.label) {
            return options;
        }
        const needle = query.toLowerCase();
        return options.filter((opt) => opt.label.toLowerCase().includes(needle));
    }, [options, query, selectedOption?.label]);

    const resetQuery = () => setQuery(selectedOption?.label ?? "");

    const selectOption = (option: ComboboxOption) => {
        if (option.disabled) {
            return;
        }
        if (!isControlled) {
            setUncontrolledValue(option.value);
        }
        onChange?.(option.value);
        setQuery(option.label);
        setOpen(false);
        setActiveIndex(-1);
    };

    const clearSelection = () => {
        if (!isControlled) {
            setUncontrolledValue(null);
        }
        onChange?.(null);
        setQuery("");
        inputRef.current?.focus();
    };

    useEffect(() => {
        if (!open) {
            return undefined;
        }
        const handlePointerDown = (e: PointerEvent) => {
            if (referenceEl?.contains(e.target as Node)) {
                return;
            }
            if (floatingEl?.contains(e.target as Node)) {
                return;
            }
            setOpen(false);
            resetQuery();
        };
        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- handlePointerDown is recreated each render; re-binding only on open/referenceEl/floatingEl is intentional
    }, [open, referenceEl, floatingEl]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!open) {
                setOpen(true);
                return;
            }
            setActiveIndex((i) => nextEnabledIndex(filteredOptions, i, 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((i) => nextEnabledIndex(filteredOptions, i, -1));
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (open && activeIndex >= 0 && filteredOptions[activeIndex]) {
                selectOption(filteredOptions[activeIndex]);
            }
        } else if (e.key === "Escape") {
            setOpen(false);
            resetQuery();
        }
    };

    return {
        selectedValue,
        selectedOption,
        query,
        setQuery,
        open,
        setOpen,
        activeIndex,
        setActiveIndex,
        setReferenceEl,
        setFloatingEl,
        inputRef,
        floatingStyles,
        filteredOptions,
        selectOption,
        clearSelection,
        handleKeyDown,
    };
};

/**
 * A searchable, single-select dropdown: type to filter a list of options, then pick one with the
 * keyboard or mouse. For a simple fixed-option dropdown with no filtering, use `Select` instead.
 */
export const Combobox: React.FC<ComboboxProps> = ({
    id,
    options,
    value,
    onChange,
    placeholder = "Search...",
    emptyMessage = "No results found.",
    disabled = false,
    label,
    labelPosition = "top",
    required = false,
    error,
    className,
    style,
    width,
    "data-testid": dataTestId,
}) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const listId = `${inputId}-listbox`;

    const {
        selectedValue,
        selectedOption,
        query,
        setQuery,
        open,
        setOpen,
        activeIndex,
        setActiveIndex,
        setReferenceEl,
        setFloatingEl,
        inputRef,
        floatingStyles,
        filteredOptions,
        selectOption,
        clearSelection,
        handleKeyDown,
    } = useComboboxState(options, value, onChange);

    return (
        <InputWrapper
            label={label}
            labelPosition={labelPosition}
            error={error}
            required={required}
            className={clsx("combobox", className)}
            style={style}
            width={width}
            value={query}>
            <span className="input-field" ref={setReferenceEl}>
                <input
                    id={inputId}
                    ref={inputRef}
                    className="input"
                    role="combobox"
                    autoComplete="off"
                    placeholder={placeholder}
                    disabled={disabled}
                    value={query}
                    data-testid={dataTestId}
                    aria-expanded={open}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    aria-activedescendant={open && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
                    onFocus={() => setOpen(true)}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setOpen(true);
                        setActiveIndex(-1);
                    }}
                    onKeyDown={handleKeyDown}
                />
                {!isEmpty(selectedOption) && !disabled && (
                    <button
                        type="button"
                        className="combobox__clear"
                        aria-label="Clear selection"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={clearSelection}>
                        <FaX size={11} />
                    </button>
                )}
                <FaChevronDown size={12} className="combobox__chevron" aria-hidden="true" />
            </span>
            {open && (
                <ComboboxListbox
                    listId={listId}
                    options={filteredOptions}
                    selectedValue={selectedValue ?? null}
                    activeIndex={activeIndex}
                    emptyMessage={emptyMessage}
                    floatingRef={setFloatingEl}
                    floatingStyles={floatingStyles}
                    onHoverOption={setActiveIndex}
                    onSelectOption={selectOption}
                />
            )}
        </InputWrapper>
    );
};
