"use client";

import { useId, useRef, useState } from "react";
import clsx from "clsx";
import { isEmpty } from "../../utilities/validations";
import "./Tabs.scss";

export type TabItemType = {
    /** Stable identity for the tab; auto-generated from the list index if omitted. */
    id?: string;
    label: React.ReactNode;
    content: React.ReactNode;
    disabled?: boolean;
};

export type TabsProps = Omit<React.ComponentPropsWithoutRef<"div">, "onChange"> & {
    items: TabItemType[];
    /** Controlled active tab id. Omit to let Tabs manage its own state. */
    value?: string;
    /** Initial active tab id when uncontrolled. Defaults to the first non-disabled tab. */
    defaultValue?: string;
    onChange?: (value: string) => void;
    orientation?: "horizontal" | "vertical";
};

const resolveId = (item: TabItemType, index: number, generatedId: string) => item.id ?? `${generatedId}-${index}`;

const resolveDefaultActive = (items: TabItemType[], generatedId: string, defaultValue?: string) => {
    if (defaultValue !== undefined) {
        return defaultValue;
    }
    const firstEnabledIndex = items.findIndex((item) => !item.disabled);
    const index = firstEnabledIndex === -1 ? 0 : firstEnabledIndex;
    return resolveId(items[index], index, generatedId);
};

/**
 * Tabs follows the WAI-ARIA Tabs pattern: a `role="tablist"` of `role="tab"` triggers, each
 * controlling a `role="tabpanel"`. Keyboard support (Left/Right or Up/Down depending on
 * `orientation`, Home/End) moves focus and activates the newly focused tab automatically.
 */
export const Tabs: React.FC<Readonly<TabsProps>> = ({
    items,
    value,
    defaultValue,
    onChange,
    orientation = "horizontal",
    className,
    style,
    ...rest
}) => {
    const generatedId = useId();
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const [uncontrolledActive, setUncontrolledActive] = useState<string>(() =>
        resolveDefaultActive(items, generatedId, defaultValue),
    );
    const isControlled = value !== undefined;
    const activeId = isControlled ? value : uncontrolledActive;

    const setActiveId = (next: string) => {
        if (!isControlled) {
            setUncontrolledActive(next);
        }
        onChange?.(next);
    };

    const focusTab = (index: number) => {
        const count = items.length;
        let nextIndex = ((index % count) + count) % count;
        for (let attempts = 0; attempts < count && items[nextIndex].disabled; attempts += 1) {
            nextIndex = (nextIndex + 1) % count;
        }
        tabRefs.current[nextIndex]?.focus();
        const item = items[nextIndex];
        if (!item.disabled) {
            setActiveId(resolveId(item, nextIndex, generatedId));
        }
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
        const isHorizontal = orientation === "horizontal";
        const nextKey = isHorizontal ? "ArrowRight" : "ArrowDown";
        const prevKey = isHorizontal ? "ArrowLeft" : "ArrowUp";

        switch (e.key) {
            case nextKey:
                e.preventDefault();
                focusTab(index + 1);
                break;
            case prevKey:
                e.preventDefault();
                focusTab(index - 1);
                break;
            case "Home":
                e.preventDefault();
                focusTab(0);
                break;
            case "End":
                e.preventDefault();
                focusTab(items.length - 1);
                break;
            default:
                break;
        }
    };

    if (isEmpty(items)) {
        return <></>;
    }

    return (
        <div className={clsx("tabs", `tabs--${orientation}`, className)} style={style} {...rest}>
            <div className="tabs__list" role="tablist" aria-orientation={orientation}>
                {items.map((item, index) => {
                    const itemId = resolveId(item, index, generatedId);
                    const tabId = `${itemId}-tab`;
                    const panelId = `${itemId}-panel`;
                    const isActive = itemId === activeId;

                    return (
                        <button
                            type="button"
                            key={itemId}
                            id={tabId}
                            ref={(el) => {
                                tabRefs.current[index] = el;
                            }}
                            className="tabs__trigger"
                            role="tab"
                            aria-selected={isActive}
                            aria-controls={panelId}
                            disabled={item.disabled}
                            tabIndex={isActive ? 0 : -1}
                            data-active={isActive}
                            onClick={() => setActiveId(itemId)}
                            onKeyDown={(e) => onKeyDown(e, index)}>
                            {item.label}
                        </button>
                    );
                })}
            </div>
            {items.map((item, index) => {
                const itemId = resolveId(item, index, generatedId);
                const tabId = `${itemId}-tab`;
                const panelId = `${itemId}-panel`;
                const isActive = itemId === activeId;

                return (
                    <div
                        key={itemId}
                        id={panelId}
                        className="tabs__panel"
                        role="tabpanel"
                        aria-labelledby={tabId}
                        hidden={!isActive}
                        tabIndex={0}>
                        {item.content}
                    </div>
                );
            })}
        </div>
    );
};
