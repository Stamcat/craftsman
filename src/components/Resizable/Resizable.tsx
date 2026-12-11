"use client";

import { Fragment, useCallback, useId, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import "./Resizable.scss";

export type ResizablePanelConfig = {
    id?: string;
    content: React.ReactNode;
    /** Initial size as a percentage of the group's main axis. Defaults to an even split. */
    defaultSize?: number;
    /** Minimum size as a percentage. Defaults to `10`. */
    minSize?: number;
    /** Maximum size as a percentage. Defaults to `90`. */
    maxSize?: number;
    className?: string;
    style?: React.CSSProperties;
};

export type ResizableProps = {
    panels: ResizablePanelConfig[];
    /** Axis the panels are laid out (and resized) along. Defaults to `"horizontal"`. */
    orientation?: "horizontal" | "vertical";
    /** Called with the current panel sizes (percentages, summing to 100) whenever a drag/keyboard
     * resize changes them. */
    onLayoutChange?: (sizes: number[]) => void;
    className?: string;
    style?: React.CSSProperties;
    "data-testid"?: string;
};

const KEYBOARD_STEP = 2;
const KEYBOARD_STEP_LARGE = 10;

const evenSizes = (count: number): number[] => Array.from({ length: count }, () => 100 / count);

const clampPair = (
    leftSize: number,
    rightSize: number,
    delta: number,
    leftMin: number,
    leftMax: number,
    rightMin: number,
    rightMax: number,
): number => {
    const maxDelta = Math.min(leftMax - leftSize, rightSize - rightMin);
    const minDelta = Math.max(leftMin - leftSize, rightSize - rightMax);
    return Math.min(maxDelta, Math.max(minDelta, delta));
};

/**
 * A row (or column) of panels separated by draggable/keyboard-resizable handles, sized as
 * percentages of the group's main axis. Each entry in `panels` is a pane of arbitrary `content`;
 * sizes redistribute between the two panels on either side of the handle being dragged, clamped by
 * each panel's own `minSize`/`maxSize`. Not a scroll/overflow primitive — pair with your own
 * `overflow: auto` on `content` if a panel's contents can exceed its size.
 */
export const Resizable: React.FC<Readonly<ResizableProps>> = ({
    panels,
    orientation = "horizontal",
    onLayoutChange,
    className,
    style,
    "data-testid": dataTestId,
}) => {
    const baseId = useId();
    const containerRef = useRef<HTMLDivElement>(null);
    const [sizes, setSizes] = useState<number[]>(() =>
        panels.map((panel, index) => panel.defaultSize ?? evenSizes(panels.length)[index]),
    );

    const bounds = useMemo(
        () => panels.map((panel) => ({ min: panel.minSize ?? 10, max: panel.maxSize ?? 90 })),
        [panels],
    );

    const applyDelta = useCallback(
        (index: number, startSizes: [number, number], deltaPercent: number) => {
            const [startLeft, startRight] = startSizes;
            const clamped = clampPair(
                startLeft,
                startRight,
                deltaPercent,
                bounds[index].min,
                bounds[index].max,
                bounds[index + 1].min,
                bounds[index + 1].max,
            );
            setSizes((prev) => {
                const next = [...prev];
                next[index] = startLeft + clamped;
                next[index + 1] = startRight - clamped;
                onLayoutChange?.(next);
                return next;
            });
        },
        [bounds, onLayoutChange],
    );

    const startDragging = (index: number) => (event: React.PointerEvent) => {
        const startSizes: [number, number] = [sizes[index], sizes[index + 1]];
        const startPos = orientation === "horizontal" ? event.clientX : event.clientY;
        const move = (moveEvent: PointerEvent) => {
            const container = containerRef.current;
            if (!container) {
                return;
            }
            const rect = container.getBoundingClientRect();
            const axisSize = orientation === "horizontal" ? rect.width : rect.height;
            const pos = orientation === "horizontal" ? moveEvent.clientX : moveEvent.clientY;
            applyDelta(index, startSizes, ((pos - startPos) / axisSize) * 100);
        };
        const stop = () => {
            globalThis.removeEventListener("pointermove", move);
            globalThis.removeEventListener("pointerup", stop);
        };
        globalThis.addEventListener("pointermove", move);
        globalThis.addEventListener("pointerup", stop);
    };

    const handleKeyDown = (index: number) => (event: React.KeyboardEvent) => {
        const forwardKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
        const backwardKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
        const step = event.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP;
        if (event.key === forwardKey) {
            event.preventDefault();
            applyDelta(index, [sizes[index], sizes[index + 1]], step);
        } else if (event.key === backwardKey) {
            event.preventDefault();
            applyDelta(index, [sizes[index], sizes[index + 1]], -step);
        } else if (event.key === "Home") {
            event.preventDefault();
            applyDelta(index, [sizes[index], sizes[index + 1]], -(sizes[index] - bounds[index].min));
        } else if (event.key === "End") {
            event.preventDefault();
            applyDelta(index, [sizes[index], sizes[index + 1]], bounds[index].max - sizes[index]);
        }
    };

    return (
        <div
            ref={containerRef}
            className={clsx("resizable", `resizable--${orientation}`, className)}
            style={style}
            data-testid={dataTestId}>
            {panels.map((panel, index) => (
                <Fragment key={panel.id ?? `panel-${index}`}>
                    <div
                        id={`${baseId}-${index}`}
                        className={clsx("resizable__panel", panel.className)}
                        style={{ ...panel.style, flexBasis: `${sizes[index]}%` }}>
                        {panel.content}
                    </div>
                    {index < panels.length - 1 && (
                        /* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- ARIA splitter pattern: role="separator" + tabIndex + aria-valuenow makes this a focusable resize handle, which requires pointer/keyboard handlers */
                        <div
                            role="separator"
                            tabIndex={0}
                            aria-orientation={orientation === "horizontal" ? "vertical" : "horizontal"}
                            aria-valuenow={Math.round(sizes[index])}
                            aria-valuemin={bounds[index].min}
                            aria-valuemax={bounds[index].max}
                            aria-controls={`${baseId}-${index}`}
                            className="resizable__handle"
                            onPointerDown={startDragging(index)}
                            onKeyDown={handleKeyDown(index)}>
                            <span className="resizable__handle-grip" />
                        </div>
                        /* eslint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- end of ARIA splitter handle */
                    )}
                </Fragment>
            ))}
        </div>
    );
};
