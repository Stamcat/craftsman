"use client";

import { useState } from "react";
import clsx from "clsx";
import { isEmpty } from "../../utilities/validations";
import type { LabelPosition } from "../../utilities/types";
import "./Input.scss";

export type LabeledInput = {
    /** String is recommended, use ReactNode to for custom elements */
    label?: string | React.ReactNode;
    /** Default position is top. Strongly recommend text label for accessibility, use 'hidden' if you don't want to display it. */
    labelPosition?: LabelPosition;
    /** String will render error with text, true changes only field style, use ReactNode to for custom elements */
    error?: string | boolean | React.ReactNode;
    /** Shows Required '*' if true */
    required?: boolean;
    /** Optional - This targets input field styles directly */
    inputStyle?: React.CSSProperties;
    /** Optional - Adds a className to the input/textarea/select element itself, alongside the base "input" class */
    inputClassName?: string;
    /** Optional trailing element rendered inside the input field wrapper. This can be a button, icon, etc */
    endAdornment?: React.ReactNode;
    preAdornment?: React.ReactNode;
    /** Fires on click of the wrapping <label> element. Use to override the browser's default behavior of forwarding the click to the first focusable child. */
    onLabelClick?: React.MouseEventHandler<HTMLLabelElement>;
    /** Optional - This targets the wrapping <label> element directly, e.g. to set width: 100% */
    labelStyle?: React.CSSProperties;
    /** Optional - Adds a className to the wrapping <label> element */
    labelClassName?: string;
    /** Optional - Sets the field's width, accepts any CSS length e.g. "50%" or "50px" */
    width?: string;
    /** Optional - Applied to the field's wrapping element, for components (e.g. DatePicker, Combobox, SelectWheel) whose interactive element isn't a plain native input/select/textarea. */
    "data-testid"?: string;
};

export type InputWrapperProps = React.ComponentProps<"input" | "textarea" | "select"> &
    LabeledInput & {
        /** Optional helper text rendered below the control, alongside (not instead of) `error`. For non-error guidance, e.g. "Must be at least 8 characters." */
        description?: React.ReactNode;
    };

/**
 * For accessibility, we recommend using assigning an ID to every Input element.
 * If no ID exists, we will generate a random value.
 */
export const InputWrapper: React.FC<InputWrapperProps> = ({
    label,
    labelPosition = "top",
    required = false,
    error,
    description,
    className,
    style,
    children,
    value,
    defaultValue,
    onLabelClick,
    labelStyle,
    labelClassName,
    width,
    "data-testid": dataTestId,
}) => {
    const isControlled = value !== undefined;
    const isInvalid = !isEmpty(error);
    const [uncontrolledHasInput, setUncontrolledHasInput] = useState(!isEmpty(defaultValue));
    const hasInput = isControlled ? !isEmpty(value) : uncontrolledHasInput;

    // reads the live DOM value so uncontrolled fields (defaultValue only, no onChange) update as the user types
    const handleFieldInput: React.FormEventHandler<HTMLDivElement> = (event) => {
        if (isControlled) {
            return;
        }
        const target = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
        setUncontrolledHasInput(!isEmpty(target.value));
    };

    return (
        <div
            data-label-position={labelPosition}
            data-required={required}
            data-has-input={hasInput}
            data-invalid={isInvalid}
            data-testid={dataTestId}
            className={clsx("input-wrapper", className)}
            style={{ ...style, ...(width ? ({ "--input-width": width } as React.CSSProperties) : undefined) }}
            onInput={handleFieldInput}
            onChange={handleFieldInput}>
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- native <label> already forwards activation to its associated control via keyboard */}
            <label onClick={onLabelClick} className={labelClassName} style={labelStyle}>
                {!isEmpty(label) && (
                    <div className={clsx("input-label", labelPosition === "hidden" && "input-label--visually-hidden")}>
                        {label}
                    </div>
                )}
                {children}
            </label>
            {!isEmpty(description) && <div className="input-description">{description}</div>}
            {isInvalid && <div className="input-error">{error}</div>}
        </div>
    );
};
