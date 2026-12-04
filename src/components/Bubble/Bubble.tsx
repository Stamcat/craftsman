"use client";

import clsx from "clsx";
import { isEmpty } from "../../utilities/validations";
import type { BubbleAlign, BubbleVariant } from "../../utilities/types";
import "./Bubble.scss";

export type BubbleProps = Omit<React.HTMLAttributes<HTMLElement>, "children" | "onClick"> & {
    children: React.ReactNode;
    /** Visual treatment. default = "default" */
    variant?: BubbleVariant;
    /** Inline alignment of the bubble within the conversation. default = "start" */
    align?: BubbleAlign;
    /** Renders the bubble surface as a different element, e.g. for a clickable suggestion/reply. default = "div" */
    as?: "div" | "button" | "a";
    href?: string;
    onClick?: (e: React.MouseEvent<HTMLElement>) => void;
    /** Reactions row anchored to the bubble edge, e.g. a row of emoji or icon buttons. */
    reactions?: React.ReactNode;
    /** Edge the reactions anchor to. default = "bottom" */
    reactionsSide?: "top" | "bottom";
    /** Inline alignment of the reactions row. default = "end" */
    reactionsAlign?: BubbleAlign;
};

/**
 * Bubble displays a single framed message surface — chat text, a short structured reply, or a
 * quoted message — with optional reactions anchored to its edge. It's intentionally scoped to the
 * bubble itself; compose it with `BubbleGroup` and your own avatar/timestamp markup to build a
 * full conversation.
 */
export const Bubble: React.FC<BubbleProps> = (props) => {
    const {
        children,
        variant = "default",
        align = "start",
        as = "div",
        href,
        onClick,
        reactions,
        reactionsSide = "bottom",
        reactionsAlign = "end",
        className,
        style,
        ...rest
    } = props;
    const Tag = as;
    let interactiveProps: { href?: string; onClick?: typeof onClick; type?: "button" } = {};

    if (as === "a") {
        interactiveProps = { href, onClick };
    } else if (as === "button") {
        interactiveProps = { type: "button", onClick };
    }

    return (
        <div className={clsx("bubble-row", `bubble-row--${align}`, className)} style={style}>
            <div className={clsx("bubble-anchor", variant === "ghost" && "bubble-anchor--ghost")}>
                <Tag className={clsx("bubble", `bubble--${variant}`)} {...interactiveProps} {...rest}>
                    {children}
                </Tag>
                {!isEmpty(reactions) && (
                    <div
                        className={clsx(
                            "bubble-reactions",
                            `bubble-reactions--${reactionsSide}`,
                            `bubble-reactions--${reactionsAlign}`,
                        )}>
                        {reactions}
                    </div>
                )}
            </div>
        </div>
    );
};

export type BubbleGroupProps = React.ComponentPropsWithoutRef<"div">;

/**
 * Groups consecutive `Bubble`s from the same sender with a tighter vertical gap. Set `align` on
 * each `Bubble` individually — `BubbleGroup` only controls spacing.
 */
export const BubbleGroup: React.FC<BubbleGroupProps> = ({ className, children, ...rest }) => (
    <div className={clsx("bubble-group", className)} {...rest}>
        {children}
    </div>
);
