"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import clsx from "clsx";
import { InputWrapper, type LabeledInput } from "../Input/InputWrapper";
import "./InputOTP.scss";

export type InputOTPProps = Pick<
    LabeledInput,
    "label" | "labelPosition" | "error" | "required" | "labelStyle" | "labelClassName" | "onLabelClick" | "data-testid"
> & {
    /** Number of character boxes. Default: 6. */
    length?: number;
    /** Controlled value — the full code as a single string. Omit (with `defaultValue`) for uncontrolled. */
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    /** Fires once, the moment the code reaches `length` characters. */
    onComplete?: (value: string) => void;
    /** Renders each box's character masked (like a password field) instead of as plain text. */
    mask?: boolean;
    /** Restricts each box to characters matching this regex. Default: digits only (`/^\d$/`). */
    pattern?: RegExp;
    disabled?: boolean;
    /** Focuses the first box on mount. */
    autoFocus?: boolean;
    id?: string;
    name?: string;
    className?: string;
    style?: CSSProperties;
    /** Overrides for this component's user-facing strings; all default to English. */
    labels?: {
        /** Accessible label for the boxes' fieldset. Defaults to "One-time code". */
        group?: string;
        /** Per-box aria-label. Receives the 1-based box number and total length. */
        digit?: (index: number, length: number) => string;
    };
};

// Builds the full code string from the current per-box values after a single box changes.
const withCharAt = (chars: string[], index: number, char: string): string[] => {
    const next = [...chars];
    next[index] = char;
    return next;
};

/**
 * A one-time-passcode field: a fixed number of single-character boxes that together represent one
 * code, with auto-advancing focus, backspace-to-retreat, and paste-to-fill-all-boxes. Use this for
 * OTP/verification codes only — for any other "pick one value" field use `Input`, `Select`, or
 * `Combobox` instead.
 */
export const InputOTP: React.FC<Readonly<InputOTPProps>> = ({
    label,
    labelPosition = "top",
    required = false,
    error,
    style,
    labelStyle,
    labelClassName,
    onLabelClick,
    length = 6,
    value,
    defaultValue,
    onChange,
    onComplete,
    mask = false,
    pattern = /^\d$/,
    disabled = false,
    autoFocus = false,
    id,
    name,
    className,
    labels,
    "data-testid": dataTestId,
}) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const boxRefs = useRef<(HTMLInputElement | null)[]>([]);

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue ?? "");
    const currentValue = isControlled ? (value ?? "") : internalValue;
    const chars = Array.from({ length }, (_, i) => currentValue[i] ?? "");

    useEffect(() => {
        if (autoFocus) {
            boxRefs.current[0]?.focus();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- focus only once, on mount
    }, []);

    const commit = (nextChars: string[]) => {
        const next = nextChars.join("");
        if (!isControlled) {
            setInternalValue(next);
        }
        onChange?.(next);
        if (next.length === length) {
            onComplete?.(next);
        }
    };

    const handleBoxChange = (index: number, raw: string) => {
        const char = raw.slice(-1);
        if (char && !pattern.test(char)) {
            return;
        }
        commit(withCharAt(chars, index, char));
        if (char && index < length - 1) {
            boxRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace") {
            if (chars[index]) {
                commit(withCharAt(chars, index, ""));
                return;
            }
            if (index > 0) {
                e.preventDefault();
                commit(withCharAt(chars, index - 1, ""));
                boxRefs.current[index - 1]?.focus();
            }
        } else if (e.key === "ArrowLeft" && index > 0) {
            e.preventDefault();
            boxRefs.current[index - 1]?.focus();
        } else if (e.key === "ArrowRight" && index < length - 1) {
            e.preventDefault();
            boxRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
        const filtered = Array.from(e.clipboardData.getData("text")).filter((c) => pattern.test(c));
        if (filtered.length === 0) {
            return;
        }
        e.preventDefault();
        const next = [...chars];
        let cursor = index;
        for (const char of filtered) {
            if (cursor >= length) {
                break;
            }
            next[cursor] = char;
            cursor += 1;
        }
        commit(next);
        boxRefs.current[Math.min(cursor, length - 1)]?.focus();
    };

    return (
        <InputWrapper
            className={clsx("input-otp", className)}
            label={label}
            labelPosition={labelPosition}
            error={error}
            required={required}
            style={style}
            labelStyle={labelStyle}
            labelClassName={labelClassName}
            onLabelClick={onLabelClick}
            data-testid={dataTestId}>
            <fieldset className="input-otp__boxes" aria-label={labels?.group ?? "One-time code"}>
                {chars.map((char, index) => (
                    <input
                        key={index}
                        ref={(el) => {
                            boxRefs.current[index] = el;
                        }}
                        id={index === 0 ? inputId : undefined}
                        name={index === 0 ? name : undefined}
                        type={mask ? "password" : "text"}
                        inputMode="numeric"
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        maxLength={1}
                        disabled={disabled}
                        value={char}
                        aria-label={(labels?.digit ?? ((i, len) => `Digit ${i} of ${len}`))(index + 1, length)}
                        className={clsx("input", "input-otp__box", { "input-otp__box--filled": !!char })}
                        onChange={(e) => handleBoxChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={(e) => handlePaste(index, e)}
                        onFocus={(e) => e.target.select()}
                    />
                ))}
            </fieldset>
        </InputWrapper>
    );
};
