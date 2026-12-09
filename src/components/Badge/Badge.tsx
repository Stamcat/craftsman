"use client";

import clsx from "clsx";
import { IoAddOutline, IoCloseOutline } from "react-icons/io5";
import { isEmpty } from "../../utilities/validations";
import type { BadgeType } from "../../utilities/types";
import "./Badge.scss";

const normalizeSize = (size?: number) => (typeof size === "number" ? Math.min(10, Math.max(0.1, size)) : undefined);

export type BadgeProps = Omit<React.ComponentPropsWithoutRef<"span">, "onClick"> & {
    children: React.ReactNode;
    /** Visual/semantic variant. default = "default" */
    variant?: BadgeType;
    /** Scale multiplier (0.1-10); affects padding and font size. default = 1 */
    size?: number;
    /** Leading icon, e.g. a category icon. Ignored if `onAdd` is set (the add icon takes its place). */
    icon?: React.ReactNode;
    /** Renders a trailing remove button. Ignored if `onAdd` is set. */
    onRemove?: (e: React.MouseEvent<HTMLButtonElement>) => void;
    /** Accessible label for the remove button. default = `Remove ${children}` (only used when `children` is a string) */
    removeLabel?: string;
    /** Renders the whole badge as a clickable "add" affordance (e.g. "+ Add label") instead of a static badge. Takes priority over `onRemove`. */
    onAdd?: (e: React.MouseEvent<HTMLButtonElement>) => void;
    disabled?: boolean;
};

/**
 * Badge is a compact label, similar to shadcn's Badge, with first-class support for a leading icon,
 * a trailing remove button (`onRemove`), or rendering itself as an "add" trigger (`onAdd`) — the
 * common filter-chip/tag-input patterns shadcn's Badge alone doesn't cover.
 */
export const Badge: React.FC<BadgeProps> = (props) => {
    const {
        children,
        variant = "default",
        size,
        icon,
        onRemove,
        removeLabel,
        onAdd,
        disabled,
        className,
        style,
        ...rest
    } = props;
    const normalizedSize = normalizeSize(size);
    const sizeStyle = normalizedSize ? ({ "--badge-size": normalizedSize } as React.CSSProperties) : undefined;
    const resolvedStyle = { ...sizeStyle, ...style };
    const resolvedRemoveLabel = removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove");

    if (onAdd) {
        return (
            <button
                type="button"
                className={clsx("badge", `badge--${variant}`, "badge--add", className)}
                style={resolvedStyle}
                onClick={onAdd}
                disabled={disabled}
                {...rest}>
                <span className="badge-icon" aria-hidden="true">
                    {icon ?? <IoAddOutline />}
                </span>
                {children}
            </button>
        );
    }

    return (
        <span
            className={clsx("badge", `badge--${variant}`, disabled && "badge--disabled", className)}
            style={resolvedStyle}
            {...rest}>
            {!isEmpty(icon) && (
                <span className="badge-icon" aria-hidden="true">
                    {icon}
                </span>
            )}
            {children}
            {onRemove && (
                <button
                    type="button"
                    className="badge-remove"
                    onClick={onRemove}
                    disabled={disabled}
                    aria-label={resolvedRemoveLabel}>
                    <IoCloseOutline />
                </button>
            )}
        </span>
    );
};
