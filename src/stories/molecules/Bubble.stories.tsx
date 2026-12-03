import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bubble, BubbleGroup } from "../../components/Bubble/Bubble";

const meta: Meta<typeof Bubble> = {
    title: "Molecules/Bubble",
    component: Bubble,
    tags: ["autodocs"],
    argTypes: {
        variant: {
            control: "select",
            options: ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"],
        },
        align: {
            control: "select",
            options: ["start", "end"],
        },
    },
    args: {
        children: "Hey! Want to see chat bubbles?",
        variant: "default",
        align: "start",
    },
};

export default meta;
type Story = StoryObj<typeof Bubble>;

export const Basic: Story = {};

export const Variants: Story = {
    render: () => (
        <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 360 }}>
            <Bubble variant="default">This is the default primary bubble.</Bubble>
            <Bubble variant="secondary">This is the secondary variant.</Bubble>
            <Bubble variant="muted">This one is muted.</Bubble>
            <Bubble variant="tinted">This one is tinted.</Bubble>
            <Bubble variant="outline">We can also use an outlined variant.</Bubble>
            <Bubble variant="destructive">A destructive variant for errors.</Bubble>
            <Bubble variant="ghost">Ghost bubbles are full width and unframed.</Bubble>
        </div>
    ),
};

export const Alignment: Story = {
    render: () => (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 360 }}>
            <Bubble align="start">This bubble is aligned to the start.</Bubble>
            <Bubble align="end" variant="default">
                This bubble is aligned to the end.
            </Bubble>
        </div>
    ),
};

export const WithReactions: Story = {
    render: () => (
        <div style={{ width: 360, paddingBottom: 24 }}>
            <Bubble
                align="start"
                variant="secondary"
                reactions={
                    <span role="img" aria-label="Reactions: thumbs up, fire">
                        👍🔥
                    </span>
                }
            >
                Tests passed on the first try. All 142 of them.
            </Bubble>
        </div>
    ),
};

export const Interactive: Story = {
    render: () => (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 360 }}>
            <Bubble align="start">How can I help you today?</Bubble>
            <Bubble align="end" variant="muted" as="button" onClick={() => alert("Reply sent")}>
                I forgot my password
            </Bubble>
        </div>
    ),
};

export const Group: Story = {
    render: () => (
        <BubbleGroup style={{ width: 360 }}>
            <Bubble align="start">Can you tell me what's the issue?</Bubble>
            <Bubble align="end" variant="default">
                You tell me!
            </Bubble>
            <Bubble align="end" variant="default">
                It worked yesterday. You broke it!
            </Bubble>
        </BubbleGroup>
    ),
};
