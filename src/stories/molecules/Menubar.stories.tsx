import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Menubar } from "../../components/Menubar/Menubar";

const MenubarDemo = () => {
    const [wordWrap, setWordWrap] = useState(true);
    const [theme, setTheme] = useState("system");

    return (
        <Menubar
            menus={[
                {
                    label: "File",
                    items: [
                        { label: "New Tab", shortcut: "⌘T" },
                        { label: "New Window", shortcut: "⌘N" },
                        { separator: true },
                        {
                            label: "Share",
                            items: [{ label: "Email link" }, { label: "Copy link" }],
                        },
                        { label: "Print", shortcut: "⌘P" },
                    ],
                },
                {
                    label: "Edit",
                    items: [
                        { label: "Undo", shortcut: "⌘Z" },
                        { label: "Redo", shortcut: "⇧⌘Z" },
                        { separator: true },
                        { label: "Cut" },
                        { label: "Copy" },
                        { label: "Paste" },
                    ],
                },
                {
                    label: "View",
                    items: [
                        {
                            label: "Always Show Bookmarks Bar",
                            checked: wordWrap,
                            onCheckedChange: setWordWrap,
                        },
                        { separator: true },
                        { heading: true, label: "Theme" },
                        {
                            radioGroup: {
                                value: theme,
                                onValueChange: setTheme,
                                options: [
                                    { value: "light", label: "Light" },
                                    { value: "dark", label: "Dark" },
                                    { value: "system", label: "System" },
                                ],
                            },
                        },
                    ],
                },
                {
                    label: "Profiles",
                    disabled: true,
                    items: [],
                },
            ]}
        />
    );
};

const meta: Meta<typeof Menubar> = {
    title: "Molecules/Menubar",
    component: Menubar,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
    },
};

export default meta;
type Story = StoryObj<typeof Menubar>;

export const Basic: Story = {
    render: () => <MenubarDemo />,
};
