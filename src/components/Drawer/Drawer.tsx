"use client";

import clsx from "clsx";
import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";
import "./Drawer.scss";

export type DrawerDirection = "up" | "right" | "down" | "left";
export type DrawerModal = boolean | "trap-focus";
export type DrawerSnapPoint = number | `${number}px` | `${number}rem`;

const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const SWIPE_DISMISS_THRESHOLD = 80;

const resolveSnapHeight = (snapPoint: DrawerSnapPoint): string => {
    if (typeof snapPoint !== "number") {
        return snapPoint;
    }
    return snapPoint <= 1 ? `${snapPoint * 100}dvh` : `${snapPoint}px`;
};

// Cycles Tab focus between the first and last focusable elements inside the popup.
function cycleFocusOnTab(event: KeyboardEvent, popup: HTMLElement) {
    const focusable = Array.from(popup.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) => !element.hasAttribute("disabled") && element.offsetParent !== null,
    );
    if (focusable.length === 0) {
        event.preventDefault();
        popup.focus();
        return;
    }
    const first = focusable.at(0);
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
    }
}

// Zeroes out a drag offset that would move the popup past its closed position.
function clampSwipeOffset(direction: DrawerDirection, offset: number) {
    const overshootsClosed =
        (direction === "down" && offset < 0) ||
        (direction === "up" && offset > 0) ||
        (direction === "right" && offset < 0) ||
        (direction === "left" && offset > 0);
    return overshootsClosed ? 0 : offset;
}

// Determines whether a released drag offset has crossed the dismiss threshold for the given direction.
function isSwipeDismissing(direction: DrawerDirection, offset: number) {
    return (
        (direction === "down" && offset > SWIPE_DISMISS_THRESHOLD) ||
        (direction === "up" && offset < -SWIPE_DISMISS_THRESHOLD) ||
        (direction === "right" && offset > SWIPE_DISMISS_THRESHOLD) ||
        (direction === "left" && offset < -SWIPE_DISMISS_THRESHOLD)
    );
}

// Builds the aria-labelledby/describedby/label trio from whichever of title/description are present.
function getDrawerAriaProps(hasTitle: boolean, hasDescription: boolean, titleId: string, descriptionId: string) {
    return {
        "aria-labelledby": hasTitle ? titleId : undefined,
        "aria-describedby": hasDescription ? descriptionId : undefined,
        "aria-label": hasTitle ? undefined : "Drawer",
    };
}

// Builds the data-swiping/snap-points/expanded attributes that expose drawer state for styling.
function getDrawerDataAttributes(isSwiping: boolean, hasSnapPoints: boolean, isExpanded: boolean) {
    return {
        "data-swiping": isSwiping || undefined,
        "data-snap-points": hasSnapPoints || undefined,
        "data-expanded": isExpanded || undefined,
    };
}

// Derives the swipe axis plus the vertical snap-height/overlay opacity styles from the current direction and snap state.
function getDrawerLayout(
    swipeDirection: DrawerDirection,
    snapPoint: DrawerSnapPoint | undefined,
    hasSnapPoints: boolean,
) {
    const isHorizontal = swipeDirection === "left" || swipeDirection === "right";
    const snapStyle =
        !isHorizontal && snapPoint !== undefined
            ? ({ "--drawer-snap-height": resolveSnapHeight(snapPoint) } as React.CSSProperties)
            : undefined;
    const overlayStyle = hasSnapPoints ? ({ "--drawer-overlay-min-opacity": 0.5 } as React.CSSProperties) : undefined;
    return { isHorizontal, axis: isHorizontal ? "x" : "y", snapStyle, overlayStyle };
}

// Derives the current, hasSnapPoints, and isExpanded flags from the snap-point props.
function getSnapState(snapPoints: DrawerSnapPoint[] | undefined, snapPointProp: DrawerSnapPoint | undefined) {
    const snapPoint = snapPointProp ?? snapPoints?.[0];
    const hasSnapPoints = Boolean(snapPoints?.length);
    const isExpanded = hasSnapPoints && snapPoint === snapPoints?.at(-1);
    return { snapPoint, hasSnapPoints, isExpanded };
}

type DrawerHeaderSectionProps = {
    title?: string | React.ReactNode;
    description?: string | React.ReactNode;
    titleId: string;
    descriptionId: string;
};

// Renders the optional title/description header, or nothing when neither is provided.
function DrawerHeaderSection({ title, description, titleId, descriptionId }: Readonly<DrawerHeaderSectionProps>) {
    if (!title && !description) {
        return null;
    }
    return (
        <header className="drawer-header">
            {title && (
                <h2 id={titleId} className="drawer-title">
                    {title}
                </h2>
            )}
            {description && (
                <p id={descriptionId} className="drawer-description">
                    {description}
                </p>
            )}
        </header>
    );
}

type DrawerOverlayProps = {
    modal: DrawerModal;
    disablePointerDismissal: boolean;
    overlayStyle?: React.CSSProperties;
    onDismiss?: () => void;
};

// Renders the modal backdrop, or nothing for non-modal drawers.
function DrawerOverlay({ modal, disablePointerDismissal, overlayStyle, onDismiss }: Readonly<DrawerOverlayProps>) {
    if (modal !== true) {
        return null;
    }
    return (
        <div
            className="drawer-overlay"
            aria-hidden="true"
            style={overlayStyle}
            onPointerDown={() => {
                if (!disablePointerDismissal) {
                    onDismiss?.();
                }
            }}
        />
    );
}

type DrawerCloseButtonProps = {
    hideCloseButton: boolean;
    onDismiss?: () => void;
};

// Renders the built-in close (X) button, or nothing when the consumer opts out.
function DrawerCloseButton({ hideCloseButton, onDismiss }: Readonly<DrawerCloseButtonProps>) {
    if (hideCloseButton) {
        return null;
    }
    return (
        <button type="button" className="drawer-close" aria-label="Close" onClick={() => onDismiss?.()}>
            <LuX aria-hidden="true" />
        </button>
    );
}

export interface DrawerProps extends Omit<React.ComponentPropsWithoutRef<"div">, "title"> {
    visible?: boolean;
    onDismiss?: () => void;
    swipeDirection?: DrawerDirection;
    modal?: DrawerModal;
    disablePointerDismissal?: boolean;
    showSwipeHandle?: boolean;
    hideCloseButton?: boolean;
    snapPoints?: DrawerSnapPoint[];
    snapPoint?: DrawerSnapPoint;
    title?: string | React.ReactNode;
    description?: string | React.ReactNode;
    footer?: React.ReactNode;
}

/**
 * A drawer is a dismissible panel anchored to a viewport edge. Like Modal, it is fully
 * controlled by the parent (`visible`/`onDismiss`) and keeps all other state internal.
 */
export const Drawer: React.FC<DrawerProps> = (props) => {
    const {
        visible = false,
        onDismiss,
        swipeDirection = "down",
        modal = true,
        disablePointerDismissal = false,
        showSwipeHandle = false,
        hideCloseButton = false,
        snapPoints,
        snapPoint: snapPointProp,
        title,
        description,
        footer,
        children,
        className,
        style,
        ...rest
    } = props;

    const titleId = useId();
    const descriptionId = useId();
    const popupRef = useRef<HTMLDivElement>(null);
    const lastFocusedRef = useRef<HTMLElement | null>(null);
    const dragStartRef = useRef<number | null>(null);
    const dragOffsetRef = useRef(0);
    const [isSwiping, setIsSwiping] = useState(false);

    const { snapPoint, hasSnapPoints, isExpanded } = getSnapState(snapPoints, snapPointProp);

    useEffect(() => {
        if (!visible) {
            return undefined;
        }
        lastFocusedRef.current = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        if (modal === true) {
            document.body.style.overflow = "hidden";
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                if (!disablePointerDismissal) {
                    onDismiss?.();
                }
                return;
            }
            if (event.key === "Tab" && modal !== false && popupRef.current) {
                cycleFocusOnTab(event, popupRef.current);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        requestAnimationFrame(() => popupRef.current?.focus());

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
            lastFocusedRef.current?.focus();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- onDismiss/disablePointerDismissal intentionally excluded to avoid re-binding the listener every render
    }, [visible, modal]);

    if (!visible || typeof document === "undefined") {
        return null;
    }

    const { isHorizontal, axis, snapStyle, overlayStyle } = getDrawerLayout(swipeDirection, snapPoint, hasSnapPoints);

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        dragStartRef.current = isHorizontal ? event.clientX : event.clientY;
        setIsSwiping(true);
        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (dragStartRef.current === null) {
            return;
        }
        const position = isHorizontal ? event.clientX : event.clientY;
        const offset = clampSwipeOffset(swipeDirection, position - dragStartRef.current);
        dragOffsetRef.current = offset;
        const transform = isHorizontal ? `translateX(${offset}px)` : `translateY(${offset}px)`;
        popupRef.current?.style.setProperty("--drawer-drag-offset", transform);
    };

    const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
        if (dragStartRef.current === null) {
            return;
        }
        event.currentTarget.releasePointerCapture(event.pointerId);
        const dismissing = isSwipeDismissing(swipeDirection, dragOffsetRef.current);
        dragStartRef.current = null;
        dragOffsetRef.current = 0;
        setIsSwiping(false);
        popupRef.current?.style.removeProperty("--drawer-drag-offset");
        if (!disablePointerDismissal && dismissing) {
            onDismiss?.();
        }
    };

    return createPortal(
        <div className="drawer-portal">
            <DrawerOverlay
                modal={modal}
                disablePointerDismissal={disablePointerDismissal}
                overlayStyle={overlayStyle}
                onDismiss={onDismiss}
            />
            <div // NOSONAR: draggable modal/non-modal drawer; native <dialog> can't support swipe-to-dismiss, snap points, or modal={false}
                {...rest}
                ref={popupRef}
                role="dialog"
                aria-modal={modal === true ? "true" : "false"}
                {...getDrawerAriaProps(Boolean(title), Boolean(description), titleId, descriptionId)}
                tabIndex={-1}
                className={clsx("drawer-popup", `drawer-popup--${swipeDirection}`, className)}
                data-swipe-direction={swipeDirection}
                data-swipe-axis={axis}
                {...getDrawerDataAttributes(isSwiping, hasSnapPoints, isExpanded)}
                style={{ ...style, ...snapStyle }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}>
                <DrawerCloseButton hideCloseButton={hideCloseButton} onDismiss={onDismiss} />
                {showSwipeHandle && <div className="drawer-swipe-handle" aria-hidden="true" />}
                <DrawerHeaderSection
                    title={title}
                    description={description}
                    titleId={titleId}
                    descriptionId={descriptionId}
                />
                {children}
                {footer && <footer className="drawer-footer">{footer}</footer>}
            </div>
        </div>,
        document.body,
    );
};
