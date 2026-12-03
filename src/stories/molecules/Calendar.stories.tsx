import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Calendar } from "../../components/Calendar/Calendar";

const meta: Meta<typeof Calendar> = {
    title: "Molecules/Calendar",
    component: Calendar,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
    },
    argTypes: {
        value: { control: false },
        onChange: { control: false },
    },
};

export default meta;
type Story = StoryObj<typeof Calendar>;

const BasicCalendar = () => {
    const [date, setDate] = useState<Date | null>(new Date());
    return <Calendar value={date} onChange={(value) => setDate(value as Date)} />;
};

const RangeCalendar = () => {
    const [range, setRange] = useState<[Date, Date] | null>(null);
    return (
        <Calendar
            selectRange
            value={range}
            onChange={(value) => setRange(value as [Date, Date])}
        />
    );
};

export const Basic: Story = {
    render: () => <BasicCalendar />,
};

export const Range: Story = {
    render: () => <RangeCalendar />,
};
