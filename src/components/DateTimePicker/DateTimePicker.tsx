"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import clsx from "clsx";
import { InputWrapper, type LabeledInput } from "../Input/InputWrapper";
import {
    DateTimePicker as ReactDateTimePicker,
    type DateTimePickerProps as ReactDateTimePickerProps,
} from "react-datetime-picker";
import "./DateTimePicker.scss";
import "../DatePicker/ReactCalendar.scss";
import { FaRegCalendar, FaX } from "react-icons/fa6";
import { TimePickerDisplay } from "../TimePicker/TimePickerDisplay";
import { resolveLocale } from "../TimePicker/utilities";
import { formatTime } from "../../utilities/validations";
import { isMobile } from "react-device-detect";

export type DateTimePickerProps = ReactDateTimePickerProps &
    LabeledInput & {
        id?: string;
        style?: React.CSSProperties;
        format?: 24 | 12;
        labels?: {
            hour?: string;
            minute?: string;
            /** Live-region announcement when the time wheel opens. Defaults to "Time picker opened". */
            opened?: string;
        };
    };
/**
 * This component shamelessly and directly implements <a href='https://projects.wojtekmaj.pl/react-datetime-picker/'>react-datetime-picker</a>.
 */
export const DateTimePicker: React.FC<DateTimePickerProps> = ({
    label,
    id,
    labelPosition = "top",
    required = false,
    error,
    style,
    className,
    locale,
    labels,
    format,
    value,
    onChange,
    width,
    ...props
}) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    // hooks
    const wrapperRef = useRef<HTMLDivElement | null>(null);

    // state
    const [clockOpen, setClockOpen] = useState(false);

    // derived state
    const resolvedLocale = resolveLocale(locale);

    // actions
    useEffect(() => {
        if (!clockOpen) {
            return undefined;
        }
        const handlePointerDown = (event: PointerEvent) => {
            const target = event.target as Node;
            if (wrapperRef.current?.contains(target)) {
                return;
            }
            setClockOpen(false);
        };

        document.addEventListener("pointerdown", handlePointerDown, true);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown, true);
        };
    }, [clockOpen]);

    const openTimeWidget = () => {
        if (!isMobile && value instanceof Date) {
            setClockOpen(true);
            return;
        }

        // no date selected yet - focus the date field so the calendar opens instead of the time wheel
        const dateInput = wrapperRef.current?.querySelector<HTMLInputElement>('input[name="day"]');
        dateInput?.focus();
    };

    const onFocusTime = (event: React.FocusEvent<HTMLDivElement, Element>) => {
        if (event.target instanceof HTMLInputElement) {
            openTimeWidget();
        }
    };

    const onKeyDownTime = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (isMobile && event.key === "Enter") {
            setClockOpen(false);
        }
    };

    const onChangeTime = (time: string) => {
        const [hoursRaw, minutesRaw] = time.split(":");
        const hours = Number(hoursRaw);
        const minutes = Number(minutesRaw);
        if (Number.isNaN(hours) || Number.isNaN(minutes)) {
            return;
        }

        const baseDate = value instanceof Date ? new Date(value) : new Date();
        baseDate.setHours(hours, minutes, 0, 0);
        onChange?.(baseDate);
    };

    return (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keydown only dismisses the widget; focus stays on the inner input
        <div ref={wrapperRef} className="date-time-picker" onKeyDown={onKeyDownTime}>
            <span className="date-time-picker__live-region" aria-live="polite" aria-atomic="true">
                {clockOpen ? (labels?.opened ?? "Time picker opened") : undefined}
            </span>
            <InputWrapper
                id={inputId}
                onFocus={onFocusTime}
                className={clsx(className, "date-time-picker__wrapper")}
                label={label}
                labelPosition={labelPosition}
                error={error}
                required={required}
                style={style}
                width={width}
                value={value instanceof Date ? value.toISOString() : undefined}>
                <ReactDateTimePicker
                    isClockOpen={false}
                    onClockOpen={openTimeWidget}
                    // eslint-disable-next-line @typescript-eslint/no-empty-function -- isClockOpen={false} means this library callback is intentionally unused
                    onClockClose={() => {}}
                    onCalendarOpen={() => setClockOpen(false)}
                    calendarIcon={<FaRegCalendar size={16} />}
                    clearIcon={<FaX size={14} />}
                    value={value}
                    onChange={onChange}
                    {...props}
                />
                {clockOpen && (
                    <div className="date-time-picker__time-display">
                        <TimePickerDisplay
                            value={formatTime(value, locale)}
                            onChange={onChangeTime}
                            locale={resolvedLocale}
                            labels={labels}
                            format={format}
                            visible={clockOpen}
                        />
                    </div>
                )}
            </InputWrapper>
        </div>
    );
};
