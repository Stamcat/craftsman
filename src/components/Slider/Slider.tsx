"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import "./Slider.scss";

export type SliderProps = Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> & {
    /** One value per thumb. Controlled — omit to let Slider manage its own state. */
    value?: number[];
    /** Initial value(s) when uncontrolled. Defaults to a single thumb at `min`. */
    defaultValue?: number[];
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    /** Renders a hidden `<input>` per thumb so the value(s) participate in native form submission. */
    name?: string;
    /** Minimum gap (in steps) enforced between adjacent thumbs for multi-thumb (range) sliders. */
    minStepsBetweenThumbs?: number;
    onValueChange?: (value: number[]) => void;
    /** Fires once on pointer-up / key-up, after dragging or a key press settles. */
    onValueCommit?: (value: number[]) => void;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const snapToStep = (value: number, min: number, step: number) => {
    if (step <= 0) return value;
    return min + Math.round((value - min) / step) * step;
};

const getPercent = (value: number, min: number, max: number) => (max === min ? 0 : ((value - min) / (max - min)) * 100);

const getValueFromPointer = (clientX: number, rect: DOMRect, min: number, max: number, step: number) => {
    const ratio = rect.width === 0 ? 0 : clamp((clientX - rect.left) / rect.width, 0, 1);
    return clamp(snapToStep(min + ratio * (max - min), min, step), min, max);
};

const getClosestThumbIndex = (values: number[], target: number) => {
    let closest = 0;
    let smallestDiff = Infinity;
    values.forEach((thumbValue, index) => {
        const diff = Math.abs(thumbValue - target);
        if (diff < smallestDiff) {
            smallestDiff = diff;
            closest = index;
        }
    });
    return closest;
};

const constrainValueAtIndex = (
    values: number[],
    index: number,
    rawValue: number,
    min: number,
    max: number,
    minGap: number,
) => {
    let value = clamp(rawValue, min, max);
    const prev = values[index - 1];
    const next = values[index + 1];
    if (prev !== undefined) value = Math.max(value, prev + minGap);
    if (next !== undefined) value = Math.min(value, next - minGap);
    return clamp(value, min, max);
};

const KEY_STEP_DELTAS: Record<string, number> = {
    ArrowRight: 1,
    ArrowUp: 1,
    ArrowLeft: -1,
    ArrowDown: -1,
    PageUp: 10,
    PageDown: -10,
};

/**
 * Slider is an uncontrolled-by-default, multi-thumb range control: `value`/`defaultValue` always take
 * an array (one entry per thumb), so a single-handle slider is just a one-element array. Dragging and
 * keyboard input are both handled with plain pointer events and `role="slider"` — no native
 * `<input type="range">`, since a single native range element can't represent more than one thumb.
 */
export const Slider: React.FC<Readonly<SliderProps>> = ({
    value,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    name,
    minStepsBetweenThumbs = 0,
    onValueChange,
    onValueCommit,
    className,
    style,
    ...rest
}) => {
    const [uncontrolledValues, setUncontrolledValues] = useState<number[]>(defaultValue ?? [min]);
    const isControlled = value !== undefined;
    const values = isControlled ? value : uncontrolledValues;
    const trackRef = useRef<HTMLDivElement>(null);
    const dragIndexRef = useRef<number | null>(null);
    const minGap = minStepsBetweenThumbs * step;

    const commitValues = (next: number[]) => {
        if (!isControlled) setUncontrolledValues(next);
        onValueChange?.(next);
    };

    const updateIndex = (index: number, rawValue: number) => {
        const constrained = constrainValueAtIndex(values, index, rawValue, min, max, minGap);
        if (constrained === values[index]) return;
        commitValues(values.map((thumbValue, i) => (i === index ? constrained : thumbValue)));
    };

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (disabled || !trackRef.current) return;
        const rect = trackRef.current.getBoundingClientRect();
        const pointerValue = getValueFromPointer(event.clientX, rect, min, max, step);
        const index = getClosestThumbIndex(values, pointerValue);
        dragIndexRef.current = index;
        updateIndex(index, pointerValue);
        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (disabled || dragIndexRef.current === null || !trackRef.current) return;
        const rect = trackRef.current.getBoundingClientRect();
        updateIndex(dragIndexRef.current, getValueFromPointer(event.clientX, rect, min, max, step));
    };

    const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
        if (dragIndexRef.current === null) return;
        dragIndexRef.current = null;
        event.currentTarget.releasePointerCapture(event.pointerId);
        onValueCommit?.(values);
    };

    const handleThumbKeyDown = (index: number) => (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (disabled) return;
        if (event.key === "Home") {
            updateIndex(index, min);
        } else if (event.key === "End") {
            updateIndex(index, max);
        } else if (event.key in KEY_STEP_DELTAS) {
            updateIndex(index, values[index] + KEY_STEP_DELTAS[event.key] * step);
        } else {
            return;
        }
        event.preventDefault();
        onValueCommit?.(values);
    };

    const rangeStart = values.length > 1 ? Math.min(...values) : min;
    const rangeEnd = Math.max(...values);

    return (
        <div
            ref={trackRef}
            className={clsx("slider", disabled && "slider--disabled", className)}
            style={style}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            {...rest}>
            <div className="slider__track">
                <div
                    className="slider__range"
                    style={{
                        insetInlineStart: `${getPercent(rangeStart, min, max)}%`,
                        width: `${getPercent(rangeEnd, min, max) - getPercent(rangeStart, min, max)}%`,
                    }}
                />
            </div>
            {values.map((thumbValue, index) => (
                <div
                    key={`thumb-${index}`}
                    role="slider"
                    tabIndex={disabled ? -1 : 0}
                    aria-valuemin={min}
                    aria-valuemax={max}
                    aria-valuenow={thumbValue}
                    aria-disabled={disabled}
                    aria-orientation="horizontal"
                    className="slider__thumb"
                    style={{ insetInlineStart: `${getPercent(thumbValue, min, max)}%` }}
                    onKeyDown={handleThumbKeyDown(index)}
                />
            ))}
            {name
                ? values.map((thumbValue, index) => (
                      <input
                          key={`input-${index}`}
                          type="hidden"
                          name={values.length > 1 ? `${name}[${index}]` : name}
                          value={thumbValue}
                      />
                  ))
                : null}
        </div>
    );
};
