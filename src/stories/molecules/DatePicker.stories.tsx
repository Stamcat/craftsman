import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DatePicker, type DatePickerProps } from "../../components/DatePicker/DatePicker";
import { width } from "../../styles/utilities/layout";
import { zLabelPosition } from "../../utilities/types";

const meta: Meta<typeof DatePicker> = {
    title: "Molecules/DatePicker",
    component: DatePicker,
    tags: ["autodocs"],
    decorators: [
        (Story) => (
            <div style={{ minHeight: "400px" }}>
                <Story />
            </div>
        ),
    ],
    parameters: {
        layout: "padded",
    },
    args: {
        id: "testDatePicker",
        label: "Date",
        labelPosition: "top",
        required: false,
    },
    argTypes: {
        label: { control: "text" },
        labelPosition: {
            control: "select",
            options: zLabelPosition.options,
        },
        required: { control: "boolean" },
        error: { control: "text" },
        value: { control: false },
        onChange: { control: false },
        width: { control: "text" },
        locale: {
            control: "select",
            options: ["en-US", "en-GB", "fr-FR", "de-DE", "ja-JP", "ar-EG", "zh-CN", "es-MX", "hi-IN", "ko-KR"],
        },
    },
};

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultStory = (args: React.ComponentProps<typeof DatePicker>) => {
    const [value, setValue] = useState<DatePickerProps["value"]>(null);
    return <DatePicker {...args} value={value} onChange={setValue} />;
};

export const Default: Story = {
    render: (args) => <DefaultStory {...args} />,
};

const RequiredStory = (args: React.ComponentProps<typeof DatePicker>) => {
    const [value, setValue] = useState<DatePickerProps["value"]>(null);
    return <DatePicker {...args} label="Date of Birth" required value={value} onChange={setValue} />;
};

export const Required: Story = {
    render: (args) => <RequiredStory {...args} />,
};

const WithErrorMessageStory = (args: React.ComponentProps<typeof DatePicker>) => {
    const [value, setValue] = useState<DatePickerProps["value"]>(null);
    return (
        <DatePicker
            {...args}
            label="Appointment Date"
            error="Please select a valid date."
            value={value}
            onChange={setValue}
        />
    );
};

export const WithErrorMessage: Story = {
    render: (args) => <WithErrorMessageStory {...args} />,
};

const WithValueStory = (args: React.ComponentProps<typeof DatePicker>) => {
    const [value, setValue] = useState<DatePickerProps["value"]>(new Date("2026-01-15"));
    return <DatePicker {...args} value={value} onChange={setValue} />;
};

export const WithValue: Story = {
    render: (args) => <WithValueStory {...args} />,
};

export const LabelInside: Story = {
    args: {
        label: "Label Inside",
        labelPosition: "inside",
    },
    render: (args) => <WithValueStory {...args} />,
};

export const Disabled: Story = {
    args: {
        label: "Locked Date",
        value: new Date("2026-01-15"),
        disabled: true,
    },
};

export const CustomWidth: Story = {
    args: {
        label: "Width prop",
        width: "50%",
    },
    parameters: {
        docs: {
            description: {
                story: 'The `width` prop accepts any CSS length (`"50%"`, `"320px"`) and sets it via the `--input-width` CSS variable.',
            },
        },
    },
    render: (args) => <WithValueStory {...args} />,
};

const positionsGridStyle: React.CSSProperties = {
    display: "grid",
    gap: width("gutter"),
    maxWidth: width("column", 5),
};

export const LabelPositions: Story = {
    render: (args) => (
        <div style={positionsGridStyle}>
            <DatePicker {...args} label="Top" labelPosition="top" />
            <DatePicker {...args} label="Left" labelPosition="left" />
            <DatePicker {...args} label="Bottom" labelPosition="bottom" />
            <DatePicker {...args} label="Right" labelPosition="right" />
            <DatePicker {...args} label="Hidden label" labelPosition="hidden" />
        </div>
    ),
};

const LocalizationStory = (args: React.ComponentProps<typeof DatePicker>) => {
    const [value, setValue] = useState<DatePickerProps["value"]>(new Date("2026-03-05"));
    return <DatePicker {...args} label="Localized Date" value={value} onChange={setValue} />;
};

export const Localization: Story = {
    args: {
        locale: "en-US",
    },
    render: (args) => <LocalizationStory {...args} />,
};
