import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { RadioButton } from "../../components/RadioButton/RadioButton";
import { width } from "../../styles/utilities/layout";

const containerStyle: React.CSSProperties = {
    display: "grid",
    gap: width("gutter", 0.5),
};

const captainOptions = [
    { id: "captain-kirk", value: "Kirk", label: "James Tiberius Kirk" },
    { id: "captain-picard", value: "Picard", label: "Jean-Luc Picard" },
    { id: "captain-janeway", value: "Janeway", label: "Kathryn Janeway" },
    { id: "captain-sisko", value: "Sisko", label: "Benjamin Sisko" },
    { id: "captain-pike", value: "Pike", label: "Christoper Pike" },
];

type CaptainRadioGroupProps = {
    name?: string;
    labelPosition?: "right" | "left";
    initialValue?: string;
    sharedProps: Omit<
        React.ComponentProps<typeof RadioButton>,
        "id" | "value" | "label" | "checked" | "defaultChecked" | "onChange"
    >;
};

const CaptainRadioGroup = ({
    name = "favorite-captain",
    labelPosition = "right",
    initialValue = "Picard",
    sharedProps,
}: CaptainRadioGroupProps) => {
    const [selected, setSelected] = useState<string>(initialValue);

    return (
        <div style={containerStyle}>
            {captainOptions.map((option) => (
                <RadioButton
                    {...sharedProps}
                    key={option.id}
                    id={option.id}
                    name={name}
                    value={option.value}
                    label={option.label}
                    labelPosition={labelPosition}
                    defaultChecked={initialValue === option.value}
                    onChange={(event) => setSelected(event.currentTarget.value)}
                />
            ))}
            <small>Selected: {selected}</small>
        </div>
    );
};

const defaultStorySource = `const [selected, setSelected] = useState("Picard");

return (
	<Stack>
		{captainOptions.map((option) => (
			<RadioButton
				key={option.id}
				name="favorite-captain"
				id={option.id}
				value={option.value}
				label={option.label}
				labelPosition="right"
				defaultChecked={selected === option.value}
				onChange={(event) => setSelected(event.currentTarget.value)}
			/>
		))}
		<small>Selected: {selected}</small>
	</Stack>
);`;

const singleWithErrorSource = `<RadioButton
	id="single-radio-error"
	name="single-radio"
	value="kirk"
	label="James Tiberius Kirk"
	labelPosition="right"
	error="Please select this option to continue."
/>`;

const meta: Meta<typeof RadioButton> = {
    title: "Atoms/Input/RadioButton",
    component: RadioButton,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
    },
    args: {
        id: "radio-button-default",
        name: "favorite-captain",
        value: "Picard",
        labelPosition: "right",
    },
    argTypes: {
        type: { control: false },
        endAdornment: { control: false },
        error: { control: "text" },
        value: {
            control: "select",
            options: captainOptions.map((c) => c.value),
        },
        labelPosition: {
            control: "select",
            options: ["right", "left"],
        },
        size: { control: "number" },
    },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        value: "Picard",
    },
    parameters: {
        docs: {
            source: {
                code: defaultStorySource,
            },
        },
    },
    render: (args) => (
        <CaptainRadioGroup
            name={args.name}
            labelPosition={(args.labelPosition as "right" | "left") || "right"}
            initialValue={(args.value as string) || "Picard"}
            sharedProps={{ ...args }}
        />
    ),
};

export const SingleWithError: Story = {
    args: {
        id: "single-radio-error",
        name: "single-radio",
        value: "Kirk",
        label: "James Tiberius Kirk",
        labelPosition: "right",
        error: "Please select this option to continue.",
    },
    parameters: {
        docs: {
            source: {
                code: singleWithErrorSource,
            },
        },
    },
    render: (args) => (
        <div style={containerStyle}>
            <RadioButton {...args} />
        </div>
    ),
};

export const Sized: Story = {
    args: {
        id: "sized-radio",
        name: "sized-radio",
        value: "Picard",
        label: "Jean-Luc Picard",
        labelPosition: "right",
        checked: true,
        size: 1.75,
    },
    render: (args) => (
        <div style={containerStyle}>
            <RadioButton {...args} />
        </div>
    ),
};
