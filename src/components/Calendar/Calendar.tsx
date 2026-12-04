"use client";

import clsx from "clsx";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { Calendar as ReactCalendar, type CalendarProps as ReactCalendarProps } from "react-calendar";
import "../DatePicker/ReactCalendar.scss";

export type CalendarProps = ReactCalendarProps;

/**
 * Standalone calendar grid for inline date/range selection. Directly implements
 * <a href="https://github.com/wojtekmaj/react-calendar">react-calendar</a>. For a text input with a
 * popup calendar, use `DatePicker`/`DateRangePicker` instead — they're built on this same library.
 */
export const Calendar: React.FC<CalendarProps> = ({ className, ...props }) => {
    return (
        <ReactCalendar
            className={clsx("calendar", className)}
            prevLabel={<FaChevronLeft size={14} />}
            nextLabel={<FaChevronRight size={14} />}
            {...props}
        />
    );
};
