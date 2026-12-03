"use client";

import clsx from "clsx";
import { isEmpty } from "../../utilities/validations";
import "./Breadcrumb.scss";

export type BreadcrumbItemType = {
    /** Stable identity for the item; auto-generated from the list index if omitted. */
    id?: string;
    label: React.ReactNode;
    /** Renders the item as an anchor. Omit (and omit `onClick`) for plain, non-interactive text. */
    href?: string;
    onClick?: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
    icon?: React.ReactNode;
};

export type BreadcrumbProps = Omit<React.ComponentPropsWithoutRef<"nav">, "children"> & {
    items: BreadcrumbItemType[];
    /** Rendered between items. default = "/" */
    separator?: React.ReactNode;
    /** Collapses middle items behind an ellipsis once `items.length` exceeds this. Always keeps the first and last two items visible. */
    maxItems?: number;
};

/**
 * Breadcrumb renders an ordered, accessible trail of links (`<nav><ol>`) with the last item marked
 * `aria-current="page"` and rendered as plain text instead of a link, since it represents the
 * current location. Pass `maxItems` to collapse long trails behind an ellipsis.
 */
export const Breadcrumb: React.FC<BreadcrumbProps> = (props) => {
    const { items, separator = "/", maxItems, className, style, ...rest } = props;

    if (isEmpty(items)) {
        return <></>;
    }

    const lastIndex = items.length - 1;
    const shouldCollapse = typeof maxItems === "number" && items.length > maxItems;
    const visibleItems = shouldCollapse ? [items[0], ...items.slice(lastIndex - (maxItems - 2), lastIndex + 1)] : items;
    const collapsedCount = shouldCollapse ? items.length - visibleItems.length : 0;

    return (
        <nav className={clsx("breadcrumb", className)} style={style} aria-label="Breadcrumb" {...rest}>
            <ol className="breadcrumb-list">
                {visibleItems.map((item, index) => {
                    const isCurrent = item === items[lastIndex];
                    const key = item.id ?? `breadcrumb-${index}`;
                    const isInteractive = !isCurrent && (!isEmpty(item.href) || item.onClick);

                    let itemContent: React.ReactNode;

                    if (isCurrent) {
                        itemContent = (
                            <span className="breadcrumb-page" aria-current="page">
                                {item.icon}
                                {item.label}
                            </span>
                        );
                    } else if (isInteractive) {
                        itemContent = (
                            <a className="breadcrumb-link" href={item.href} onClick={item.onClick}>
                                {item.icon}
                                {item.label}
                            </a>
                        );
                    } else {
                        itemContent = (
                            <span className="breadcrumb-text">
                                {item.icon}
                                {item.label}
                            </span>
                        );
                    }

                    return (
                        <li className="breadcrumb-item" key={key}>
                            {index === 1 && collapsedCount > 0 && (
                                <>
                                    <span className="breadcrumb-ellipsis" aria-hidden="true">
                                        …
                                    </span>
                                    <span className="breadcrumb-separator" aria-hidden="true">
                                        {separator}
                                    </span>
                                </>
                            )}
                            {itemContent}
                            {index < visibleItems.length - 1 && (
                                <span className="breadcrumb-separator" aria-hidden="true">
                                    {separator}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};
