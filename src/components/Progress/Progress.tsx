"use client";

import clsx from "clsx";
import "./Progress.scss";

export type ProgressProps = Omit<React.ComponentPropsWithoutRef<"div">, "role"> & {
    /** Current value. Omit (along with `defaultValue`) to render an indeterminate progress bar. */
    value?: number;
    min?: number;
    max?: number;
    /** Shows the rounded percentage as visible text next to the bar (determinate only). */
    showValueLabel?: boolean;
    color?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * A horizontal progress bar. Pass `value` for a determinate bar (shows a specific percent complete,
 * exposed to assistive tech via `aria-valuenow`); omit it for an indeterminate bar (unknown duration).
 */
export const Progress: React.FC<Readonly<ProgressProps>> = ({
    value,
    min = 0,
    max = 100,
    showValueLabel = false,
    color,
    className,
    style,
    "aria-label": ariaLabel,
    ...rest
}) => {
    const isDeterminate = value !== undefined;
    const clamped = isDeterminate ? clamp(value, min, max) : undefined;
    const percent = clamped !== undefined ? ((clamped - min) / (max - min)) * 100 : undefined;
    const progressStyle = {
        ...(percent !== undefined ? { "--progress-value": `${percent}%` } : {}),
        ...(color ? { "--progress-color": color } : {}),
        ...style,
    } as React.CSSProperties;

    return (
        <div // NOSONAR: custom-styled fill/color/indeterminate animation aren't achievable with native <progress>
            className={clsx("progress", { "progress--indeterminate": !isDeterminate }, className)}
            style={progressStyle}
            role="progressbar"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={clamped}
            aria-label={ariaLabel ?? (isDeterminate ? undefined : "Loading")}
            {...rest}>
            <div className="progress__track">
                <div className="progress__fill" />
            </div>
            {showValueLabel && percent !== undefined && (
                <span className="progress__label" aria-hidden="true">
                    {Math.round(percent)}%
                </span>
            )}
        </div>
    );
};
