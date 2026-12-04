"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { SortableListRenderArgs } from "./SortableList";
import clsx from "clsx";
import { isItemData, type ItemData } from "./utilities";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/utils/combine";
import { draggable, dropTargetForElements } from "@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter";

export type DropEdge = "top" | "bottom";

const defaultItemLabel = (position: number, total: number) => `Item ${position} of ${total}`;

type SortableListItemProps<T> = {
    item: T;
    index: number;
    total: number;
    getKey: (item: T, index: number) => string;
    renderItem: (args: SortableListRenderArgs<T>) => React.ReactNode;
    disabled?: boolean;
    listId: string;
    onMove?: (key: string, direction: 1 | -1) => void;
    itemLabel?: (position: number, total: number) => string;
};

export function SortableListItem<T>({
    item,
    index,
    total,
    getKey,
    renderItem,
    disabled,
    listId,
    onMove,
    itemLabel,
}: SortableListItemProps<T>) {
    const [element, setElement] = useState<HTMLLIElement | null>(null);
    const [dragHandle, setDragHandle] = useState<HTMLElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dropEdge, setDropEdge] = useState<DropEdge | null>(null);
    const nodeRef = useRef<HTMLLIElement | null>(null);
    const previousRect = useRef<DOMRect | null>(null);
    const key = getKey(item, index);

    useLayoutEffect(() => {
        nodeRef.current = element;
        const node = nodeRef.current;
        if (!node) {
            return;
        }
        const previous = previousRect.current;
        const current = node.getBoundingClientRect();
        previousRect.current = current;

        const deltaY = previous ? previous.top - current.top : 0;
        if (!deltaY || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        node.style.transition = "none";
        node.style.transform = `translateY(${deltaY}px)`;
        requestAnimationFrame(() => {
            node.style.transition = "";
            node.style.transform = "";
        });
    }, [element, index]);

    useEffect(() => {
        if (!element || disabled) {
            return undefined;
        }
        const data: ItemData = { key, index, listId, item };

        return combine(
            draggable({
                element,
                dragHandle: dragHandle ?? undefined,
                getInitialData: () => data,
                onDragStart: () => setIsDragging(true),
                onDrop: () => setIsDragging(false),
            }),
            dropTargetForElements({
                element,
                getData: () => data,
                canDrop: ({ source }) => isItemData(source.data) && source.data.key !== key,
                onDrag: ({ location }) => {
                    const rect = element.getBoundingClientRect();
                    const isAfter = location.current.input.clientY > rect.top + rect.height / 2;
                    setDropEdge(isAfter ? "bottom" : "top");
                },
                onDragLeave: () => setDropEdge(null),
                onDrop: () => setDropEdge(null),
            }),
        );
    }, [element, dragHandle, key, index, disabled, listId, item]);

    const onKeyDown = onMove ? makeKeyDownHandler(onMove, key) : undefined;

    /* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- ARIA sortable-item pattern: aria-roledescription + tabIndex + keydown makes this a focusable, keyboard-reorderable item */
    return (
        <li
            key={key}
            ref={setElement}
            className={clsx("sortable-list-item", isDragging && "dragging", dropEdge && `drop-${dropEdge}`)}
            aria-roledescription="sortable item"
            aria-label={(itemLabel ?? defaultItemLabel)(index + 1, total)}
            tabIndex={onMove ? 0 : undefined}
            onKeyDown={onKeyDown}>
            {renderItem({ item, index, isDragging, dropEdge, dragHandleRef: setDragHandle })}
        </li>
    );
    /* eslint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- re-enable after sortable-item pattern exemption above */
}

function makeKeyDownHandler(onMove: (key: string, direction: 1 | -1) => void, key: string) {
    return (e: React.KeyboardEvent<HTMLLIElement>) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            onMove(key, e.key === "ArrowUp" ? -1 : 1);
        }
    };
}
