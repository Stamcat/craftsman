"use client";

import { useEffect, useId, useMemo, useState } from "react";
import clsx from "clsx";
import { useFloating, autoUpdate, offset, flip, shift } from "@floating-ui/react-dom";
import { FaChevronDown } from "react-icons/fa6";
import "./NavigationMenu.scss";

export type NavigationMenuLink = {
    id?: string;
    label: React.ReactNode;
    href?: string;
    onClick?: () => void;
    icon?: React.ReactNode;
    /** Short supporting copy rendered under `label` when `content` is an array (card-grid layout). */
    description?: React.ReactNode;
};

export type NavigationMenuItem = {
    id?: string;
    label: React.ReactNode;
    /** Renders this entry as a plain link instead of a trigger+panel. Ignored when `content` is set. */
    href?: string;
    onClick?: () => void;
    /** Styles the entry as the current page/section. */
    active?: boolean;
    disabled?: boolean;
    /** Opens a floating panel on click/hover. An array renders as a grid of link cards; a `ReactNode`
     * renders as-is, for a fully custom mega-menu layout. */
    content?: React.ReactNode | NavigationMenuLink[];
};

export type NavigationMenuProps = {
    items: NavigationMenuItem[];
    /** Accessible label for the wrapping `<nav>` landmark. Defaults to `"Main"`. */
    ariaLabel?: string;
    className?: string;
    style?: React.CSSProperties;
    "data-testid"?: string;
};

const isLinkArray = (content: NavigationMenuItem["content"]): content is NavigationMenuLink[] => Array.isArray(content);

const NavigationMenuGrid: React.FC<{ links: NavigationMenuLink[]; onNavigate: () => void }> = ({
    links,
    onNavigate,
}) => (
    <ul className="navigation-menu__grid">
        {links.map((link, index) => (
            <li key={link.id ?? index}>
                <a
                    className="navigation-menu__card"
                    href={link.href}
                    onClick={() => {
                        link.onClick?.();
                        onNavigate();
                    }}>
                    {link.icon && <span className="navigation-menu__card-icon">{link.icon}</span>}
                    <span className="navigation-menu__card-label">{link.label}</span>
                    {link.description && <span className="navigation-menu__card-description">{link.description}</span>}
                </a>
            </li>
        ))}
    </ul>
);

type TriggerProps = {
    item: NavigationMenuItem;
    open: boolean;
    focused: boolean;
    panelId: string;
    setTriggerEl: (el: HTMLButtonElement | null) => void;
    onToggle: () => void;
    onHover: () => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
};

const NavigationMenuTrigger: React.FC<TriggerProps> = ({
    item,
    open,
    focused,
    panelId,
    setTriggerEl,
    onToggle,
    onHover,
    onKeyDown,
}) => (
    <button
        ref={setTriggerEl}
        type="button"
        className={clsx("navigation-menu__trigger", {
            "navigation-menu__trigger--open": open,
            "navigation-menu__trigger--active": item.active,
        })}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-disabled={item.disabled}
        disabled={item.disabled}
        tabIndex={focused ? 0 : -1}
        onClick={onToggle}
        onMouseEnter={onHover}
        onKeyDown={onKeyDown}>
        {item.label}
        <FaChevronDown size={10} className="navigation-menu__caret" aria-hidden="true" />
    </button>
);

// finds the next enabled item index in `direction` (1 or -1), wrapping around; returns `from` if none
const nextEnabledIndex = (items: NavigationMenuItem[], from: number, direction: 1 | -1) => {
    for (let step = 1; step <= items.length; step += 1) {
        const next = (from + direction * step + items.length) % items.length;
        if (!items[next]?.disabled) {
            return next;
        }
    }
    return from;
};

type SetTriggerEls = React.Dispatch<React.SetStateAction<Record<number, HTMLButtonElement | null>>>;

// stable per-index ref callback — a fresh closure on every render would cycle null/element
// identities and loop state updates forever (see component-architecture skill)
const makeTriggerElSetter = (index: number, setTriggerEls: SetTriggerEls) => (el: HTMLButtonElement | null) =>
    setTriggerEls((prev) => (prev[index] === el ? prev : { ...prev, [index]: el }));

/**
 * A horizontal row of website navigation links, where any entry can open a floating panel
 * (`content`) instead of navigating directly — a plain `ReactNode` for a fully custom mega-menu
 * layout, or an array of `NavigationMenuLink`s for a ready-made grid of link cards. Only one panel
 * is open at a time; hovering another trigger while a panel is open switches straight to it, and
 * arrow keys move focus between top-level entries. Use `Menubar` instead for an app-style row of
 * action menus (File/Edit/View), or `Breadcrumb` for a single trail of ancestor links.
 */
export const NavigationMenu: React.FC<Readonly<NavigationMenuProps>> = ({
    items,
    ariaLabel = "Main",
    className,
    style,
    "data-testid": dataTestId,
}) => {
    const baseId = useId();
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const [focusedIndex, setFocusedIndex] = useState(0);
    const [floatingEl, setFloatingEl] = useState<HTMLDivElement | null>(null);
    const [triggerEls, setTriggerEls] = useState<Record<number, HTMLButtonElement | null>>({});

    // memoized by count (not a useRef cache) since reading/writing ref.current during render is disallowed
    const triggerElCallbacks = useMemo(
        () => items.map((_, index) => makeTriggerElSetter(index, setTriggerEls)),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only the item count matters; setTriggerEls is a stable setState identity
        [items.length],
    );
    const setTriggerEl = (index: number) => triggerElCallbacks[index];

    const { floatingStyles } = useFloating({
        placement: "bottom-start",
        strategy: "absolute",
        whileElementsMounted: autoUpdate,
        middleware: [offset(8), flip(), shift({ padding: 8 })],
        elements: { reference: openIndex !== null ? triggerEls[openIndex] : null, floating: floatingEl },
    });

    const closePanel = () => setOpenIndex(null);

    const openPanelAt = (index: number) => {
        if (items[index]?.disabled || !items[index]?.content) {
            return;
        }
        setOpenIndex(index);
        setFocusedIndex(index);
    };

    const handleToggle = (index: number) => {
        setFocusedIndex(index);
        if (openIndex === index) {
            closePanel();
        } else {
            openPanelAt(index);
        }
    };

    const handleHover = (index: number) => {
        setFocusedIndex(index);
        // only "follows the mouse" once a panel is already open — hovering alone shouldn't open one
        if (openIndex !== null && openIndex !== index && items[index]?.content) {
            openPanelAt(index);
        }
    };

    const handleTriggerKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            openPanelAt(index);
        } else if (e.key === "Escape") {
            closePanel();
        } else if (e.key === "ArrowRight") {
            e.preventDefault();
            setFocusedIndex(nextEnabledIndex(items, index, 1));
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            setFocusedIndex(nextEnabledIndex(items, index, -1));
        }
    };

    useEffect(() => {
        if (openIndex === null) {
            return undefined;
        }
        const handlePointerDown = (e: PointerEvent) => {
            const trigger = triggerEls[openIndex];
            if (trigger?.contains(e.target as Node) || floatingEl?.contains(e.target as Node)) {
                return;
            }
            closePanel();
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                closePanel();
            }
        };
        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [openIndex, triggerEls, floatingEl]);

    return (
        <nav
            aria-label={ariaLabel}
            className={clsx("navigation-menu", className)}
            style={style}
            data-testid={dataTestId}>
            <ul className="navigation-menu__list">
                {items.map((item, index) => {
                    const panelId = `${baseId}-${index}`;
                    const open = openIndex === index;
                    return (
                        <li key={item.id ?? index} className="navigation-menu__item">
                            {item.content ? (
                                <NavigationMenuTrigger
                                    item={item}
                                    open={open}
                                    focused={focusedIndex === index}
                                    panelId={panelId}
                                    setTriggerEl={setTriggerEl(index)}
                                    onToggle={() => handleToggle(index)}
                                    onHover={() => handleHover(index)}
                                    onKeyDown={(e) => handleTriggerKeyDown(index, e)}
                                />
                            ) : (
                                <a
                                    className={clsx("navigation-menu__link", {
                                        "navigation-menu__link--active": item.active,
                                    })}
                                    href={item.href}
                                    aria-disabled={item.disabled}
                                    tabIndex={focusedIndex === index ? 0 : -1}
                                    onFocus={() => setFocusedIndex(index)}
                                    onClick={item.onClick}
                                    onKeyDown={(e) => handleTriggerKeyDown(index, e)}>
                                    {item.label}
                                </a>
                            )}
                            {open && item.content && (
                                <div
                                    id={panelId}
                                    ref={setFloatingEl}
                                    className="navigation-menu__panel"
                                    style={floatingStyles}>
                                    {isLinkArray(item.content) ? (
                                        <NavigationMenuGrid links={item.content} onNavigate={closePanel} />
                                    ) : (
                                        item.content
                                    )}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};
