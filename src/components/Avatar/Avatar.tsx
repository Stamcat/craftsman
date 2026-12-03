"use client";

import { Children, cloneElement, isValidElement, useState } from "react";
import clsx from "clsx";
import { isEmpty } from "../../utilities/validations";
import type { AvatarShape, AvatarStatus } from "../../utilities/types";
import "./Avatar.scss";

const normalizeSize = (size?: number) => (typeof size === "number" ? Math.min(10, Math.max(0.1, size)) : undefined);

export type AvatarProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
    src?: string;
    alt?: string;
    /** Rendered when `src` is missing or fails to load — typically initials or an icon. */
    fallback?: React.ReactNode;
    /** Scale multiplier (0.1-10); affects overall size and font size. default = 1 */
    size?: number;
    shape?: AvatarShape;
    /** Presence indicator rendered as a dot in the bottom-right corner. Ignored if `badge` is set. */
    status?: AvatarStatus;
    /** Replaces the default status dot with custom content, e.g. an icon or a count. */
    badge?: React.ReactNode;
};

/**
 * Avatar renders an image with a graceful fallback (initials/icon) when `src` is missing or fails
 * to load, so a broken image never leaks to the user. Pair with `AvatarGroup` to stack several.
 */
export const Avatar: React.FC<AvatarProps> = (props) => {
    const { src, alt = "", fallback, size, shape = "circle", status, badge, className, style, ...rest } = props;
    const [imageFailed, setImageFailed] = useState(false);
    const showImage = !isEmpty(src) && !imageFailed;
    const hasLabel = !isEmpty(alt);
    const badgeContent = badge ?? (status ? <span className="avatar-status-dot" /> : undefined);
    const normalizedSize = normalizeSize(size);
    const sizeStyle = normalizedSize ? ({ "--avatar-size-scale": normalizedSize } as React.CSSProperties) : undefined;

    return (
        <span
            className={clsx("avatar", `avatar--${shape}`, className)}
            style={{ ...sizeStyle, ...style }}
            aria-label={hasLabel ? alt : undefined}
            {...rest}
        >
            {showImage ? (
                <span className="avatar-content">
                    <img
                        className="avatar-image"
                        src={src}
                        alt=""
                        aria-hidden="true"
                        onError={() => setImageFailed(true)}
                    />
                </span>
            ) : (
                <span className="avatar-content avatar-fallback" aria-hidden="true">
                    {fallback}
                </span>
            )}
            {!isEmpty(badgeContent) && (
                <span className={clsx("avatar-badge", status && `avatar-badge--${status}`)} aria-hidden="true">
                    {badgeContent}
                </span>
            )}
        </span>
    );
};

export type AvatarGroupProps = React.ComponentPropsWithoutRef<"div"> & {
    /** `Avatar` elements to stack; each one's `size` is inherited from the group unless set explicitly. */
    children: React.ReactNode;
    /** Avatars beyond this count collapse into a trailing "+N" indicator. Omit to render all. */
    max?: number;
    /** Scale multiplier (0.1-10) applied to every child `Avatar` that doesn't set its own `size`. default = 1 */
    size?: number;
};

/**
 * Lays out a row of overlapping `Avatar`s. Avatars beyond `max` are collapsed into a `+N` summary
 * avatar instead of being rendered, so large member lists stay compact.
 */
export const AvatarGroup: React.FC<AvatarGroupProps> = (props) => {
    const { children, max, size, className, style, ...rest } = props;
    const items = Children.toArray(children);
    const visible = typeof max === "number" ? items.slice(0, max) : items;
    const overflow = typeof max === "number" ? items.length - visible.length : 0;
    const normalizedSize = normalizeSize(size);
    const sizeStyle = normalizedSize ? ({ "--avatar-size-scale": normalizedSize } as React.CSSProperties) : undefined;

    return (
        <div className={clsx("avatar-group", className)} style={{ ...sizeStyle, ...style }} {...rest}>
            {visible.map((child, index) =>
                isValidElement<AvatarProps>(child)
                    ? cloneElement(child, { size: child.props.size ?? size, key: child.key ?? index })
                    : child,
            )}
            {overflow > 0 && <span className={clsx("avatar", "avatar--circle", "avatar-overflow")}>+{overflow}</span>}
        </div>
    );
};
