import type { Meta, StoryObj } from "@storybook/react-vite";
import { width } from "../../styles/utilities/layout";
import { Button, Modal } from "../../components";
import {
    IconAmazonPay,
    IconAmex,
    IconApplePay,
    IconDiscover,
    IconGooglePay,
    IconMaestro,
    IconMastercard,
    IconPayPal,
    IconSepa,
    IconShopPay,
    IconSquare,
    IconUnionPay,
    IconVenmo,
    IconVisa,
} from "../../components/Icons";
import React, { useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import { color } from "../../styles/utilities/color";
import { PACKAGE_NAME } from "../utilities/packageName";
/**
 * This is mostly vibe coded trash. don't look at this file as an example of how to do anything.
 * Only look at the storybook directly
 *
 */
const IMPLEMENTATION_EXAMPLE = `import { FaAccessibleIcon } from "react-icons/fa";

export function YourComponent() {
    return (
        <FaAccessibleIcon size={30} />
    );
}`;

const MAX_ICONS_PER_STORY = 200;

const getUsageSnippet = (name: string, iconPath: string) => {
    if (!name || !iconPath) {
        return "Select an icon to see its import.";
    }

    return `import { ${name} } from "${iconPath}";\n\n<${name} size={24} />`;
};

type IconRenderBoundaryProps = {
    children: React.ReactNode;
};

type IconRenderBoundaryState = {
    hasError: boolean;
};

class IconRenderBoundary extends React.PureComponent<IconRenderBoundaryProps, IconRenderBoundaryState> {
    readonly state: IconRenderBoundaryState = { hasError: false };

    static getDerivedStateFromError(): IconRenderBoundaryState {
        return { hasError: true };
    }

    public render() {
        if (this.state.hasError) {
            return <span aria-hidden="true">-</span>;
        }

        return this.props.children;
    }
}

const meta: Meta = {
    title: "Quarks/Icons",
    tags: ["autodocs"],

    parameters: {
        layout: "padded",
        docs: {
            page: () => (
                <section>
                    <h1>Icons</h1>
                    <p>
                        Craftsman implements{" "}
                        <a href="https://react-icons.github.io/" target="_blank">
                            react-icons
                        </a>{" "}
                        directly and without alteration. Each icon-set story uses namespace imports and dynamic export
                        discovery, so no per-icon imports are required.
                        <br />
                        The <strong>Payment Card Icons</strong> story documents Craftsman's own local icons (payment
                        brand marks), not a third-party set.
                        <br />
                        The <strong>Country Flags</strong> story is a separate package,{" "}
                        <a href="https://www.npmjs.com/package/country-flag-icons" target="_blank">
                            country-flag-icons
                        </a>
                        , shown here for convenience.
                    </p>
                    <blockquote>
                        <strong>Warning:</strong> These libraries may be slow to load on your local machine.
                    </blockquote>
                    <header>
                        <h4>Icon usage</h4>
                    </header>

                    <code>
                        <pre>{IMPLEMENTATION_EXAMPLE}</pre>
                    </code>
                </section>
            ),
            description: {
                component: "Craftsman implements react-icons directly and without alteration.",
            },
        },
    },
};

export default meta;
type Story = StoryObj<typeof meta>;

const pageStyle: React.CSSProperties = {
    display: "flex",
    flexFlow: "column",
    gap: width("gutter"),
};

const toolbarStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: width("gutter", 0.5),
    flexWrap: "wrap",
};

const gridStyle: React.CSSProperties = {
    display: "inline-flex",
    flexFlow: "row wrap",
    gap: width("gutter"),
};

const cardStyle: React.CSSProperties = {
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    overflow: "hidden",
    background: "#fff",
    width: "96px",
    display: "flex",
    flexDirection: "column",
};

const swatchPreviewStyle: React.CSSProperties = {
    height: "56px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderBottom: "1px solid #f3f4f6",
};

const cardFooterStyle: React.CSSProperties = {
    width: "100%",
    display: "inline-flex",
    justifyContent: "center",
};

const iconNameStyle: React.CSSProperties = {
    fontSize: "10px",
    wordBreak: "break-word",
};
type IconCardProps = {
    name: string;
    Icon: IconType;
    importPath: string;
    onSelect: (name: string, iconPath: string) => void;
};

/** Renders nothing until the card enters the viewport, then mounts the icon. */
const IconCard = ({ name, Icon, importPath, onSelect }: IconCardProps) => {
    const ref = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined");

    const onPressSelect = (e: React.MouseEvent<HTMLButtonElement>) => {
        const selectedName = e.currentTarget.value;
        const selectedPath = e.currentTarget.dataset.iconPath;
        if (!selectedPath) {
            return;
        }
        onSelect(selectedName, selectedPath);
    };

    useEffect(() => {
        if (typeof IntersectionObserver === "undefined") {
            return undefined;
        }

        const el = ref.current;
        if (!el) {
            return undefined;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.disconnect();
                }
            },
            { rootMargin: "200px" },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div style={cardStyle}>
            <div style={swatchPreviewStyle} ref={ref}>
                {inView && (
                    <Button
                        variant="text"
                        onClick={onPressSelect}
                        value={name}
                        styles={{ color: color("text") }}
                        data-icon-path={importPath}
                        aria-label={`Show import and usage for ${name}`}>
                        <IconRenderBoundary>
                            <Icon size={28} aria-label={name} />
                        </IconRenderBoundary>
                    </Button>
                )}
            </div>
            <footer style={cardFooterStyle}>
                <Button
                    variant="text"
                    onClick={onPressSelect}
                    value={name}
                    data-icon-path={importPath}
                    aria-label={`Show import and usage for ${name}`}>
                    <small style={iconNameStyle}>{name}</small>
                </Button>
            </footer>
        </div>
    );
};

type IconEntry = {
    name: string;
    Icon: IconType;
    importPath: string;
};

type IconLoadResult = {
    icons: IconEntry[];
    total: number;
};

type IconUsageState = {
    name: string;
    iconPath: string;
    visible: boolean;
};

type IconModuleLoader = () => Promise<Record<string, unknown>>;

const getIcons = (icons: Record<string, unknown>, prefix: string, importPath: string): IconLoadResult => {
    const entries = Object.entries(icons)
        .filter(
            ([name, value]) =>
                name.startsWith(prefix) && /^[A-Za-z][A-Za-z0-9]+$/.test(name) && typeof value === "function",
        )
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, Icon]) => ({
            name,
            Icon: Icon as IconType,
            importPath,
        }));

    return {
        total: entries.length,
        icons: entries,
    };
};

// country-flag-icons has no shared name prefix (exports are ISO 3166-1 alpha-2 codes) and its
// flag components have no default width/height, so it needs its own filter + fixed-size wrapper.
const getFlags = (flags: Record<string, unknown>, importPath: string): IconLoadResult => {
    const entries = Object.entries(flags)
        .filter(([name, value]) => /^[A-Z]{2}$/.test(name) && typeof value === "function")
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, Flag]) => {
            const FlagComponent = Flag as IconType;
            const SizedFlag: IconType = (props) => (
                <FlagComponent {...props} style={{ width: "32px", height: "auto" }} />
            );
            return {
                name,
                Icon: SizedFlag,
                importPath,
            };
        });

    return {
        total: entries.length,
        icons: entries,
    };
};

const getFlagUsageSnippet = (name: string, iconPath: string) => {
    if (!name || !iconPath) {
        return "Select a flag to see its import.";
    }

    return `import { ${name} } from "${iconPath}";\n\n<${name} title="${name}" style={{ width: 32 }} />`;
};

// Craftsman's own icons (payment brand marks) — a small, fixed local set, unlike the
// dynamically-discovered third-party icon/flag sets below, so no loader is needed.
const PAYMENT_ICONS_PATH = `${PACKAGE_NAME}/Icons`;
const paymentIconEntries: IconEntry[] = [
    { name: "IconAmex", Icon: IconAmex as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconDiscover", Icon: IconDiscover as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconMastercard", Icon: IconMastercard as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconMaestro", Icon: IconMaestro as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconVisa", Icon: IconVisa as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconVenmo", Icon: IconVenmo as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconPayPal", Icon: IconPayPal as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconSquare", Icon: IconSquare as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconShopPay", Icon: IconShopPay as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconApplePay", Icon: IconApplePay as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconGooglePay", Icon: IconGooglePay as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconSepa", Icon: IconSepa as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconUnionPay", Icon: IconUnionPay as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
    { name: "IconAmazonPay", Icon: IconAmazonPay as unknown as IconType, importPath: PAYMENT_ICONS_PATH },
];

const getPaymentIconUsageSnippet = (name: string, iconPath: string) => {
    if (!name || !iconPath) {
        return "Select an icon to see its import.";
    }

    return `import { ${name} } from "${iconPath}";\n\n<${name} width={40} />`;
};

type GalleryProps = {
    icons: IconEntry[] | null;
    total: number;
    error: string | null;
    getSnippet?: (name: string, iconPath: string) => string;
};

const IconGallery = ({ icons, total, error, getSnippet = getUsageSnippet }: GalleryProps) => {
    const [visibleCount, setVisibleCount] = useState(MAX_ICONS_PER_STORY);
    const sentinelRef = useRef<HTMLDivElement>(null);
    const [iconUsage, setIconUsage] = useState<IconUsageState>({
        name: "",
        iconPath: "",
        visible: false,
    });

    useEffect(() => {
        const el = sentinelRef.current;
        if (!el || !icons) {
            return undefined;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisibleCount((n) => Math.min(n + MAX_ICONS_PER_STORY, total));
                }
            },
            { rootMargin: "400px" },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [icons, total]);

    if (error) {
        return <p>{error}</p>;
    }

    if (icons === null) {
        return <p>Loading icons…</p>;
    }

    const visible = icons.slice(0, visibleCount);

    return (
        <div style={pageStyle}>
            <div style={toolbarStyle}>
                <span>
                    Showing {visible.length} of {total} icons
                </span>
            </div>
            <div style={gridStyle}>
                {visible.map(({ name, Icon, importPath }) => (
                    <IconCard
                        key={name}
                        name={name}
                        Icon={Icon}
                        importPath={importPath}
                        onSelect={(selectedName, selectedPath) => {
                            setIconUsage({
                                name: selectedName,
                                iconPath: selectedPath,
                                visible: true,
                            });
                        }}
                    />
                ))}
            </div>
            {visibleCount < total && <div ref={sentinelRef} style={{ height: 1 }} />}
            <Modal
                header={iconUsage.name || "Icon Usage"}
                visible={iconUsage.visible}
                onDismiss={() => setIconUsage((prev) => ({ ...prev, visible: false }))}>
                <code>
                    <pre>{getSnippet(iconUsage.name, iconUsage.iconPath)}</pre>
                </code>
            </Modal>
        </div>
    );
};

const LazyIconGallery = ({
    loader,
    resolve,
    importPath,
    getSnippet,
}: {
    loader: IconModuleLoader;
    resolve: (mod: Record<string, unknown>, importPath: string) => IconLoadResult;
    importPath: string;
    getSnippet?: (name: string, iconPath: string) => string;
}) => {
    const [icons, setIcons] = useState<IconEntry[] | null>(null);
    const [total, setTotal] = useState(0);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loader()
            .then((mod) => {
                const result = resolve(mod, importPath);
                setIcons(result.icons);
                setTotal(result.total);
                setError(null);
            })
            .catch(() => {
                setIcons([]);
                setTotal(0);
                setError(`Unable to load icons from ${importPath}.`);
            });
    }, [loader, resolve, importPath]);

    return <IconGallery icons={icons} total={total} error={error} getSnippet={getSnippet} />;
};

const createIconSetStory = (loader: IconModuleLoader, prefix: string, importPath: string): Story => ({
    render: () => (
        <LazyIconGallery loader={loader} resolve={(mod, path) => getIcons(mod, prefix, path)} importPath={importPath} />
    ),
});

const createFlagSetStory = (loader: IconModuleLoader, importPath: string): Story => ({
    render: () => (
        <LazyIconGallery loader={loader} resolve={getFlags} importPath={importPath} getSnippet={getFlagUsageSnippet} />
    ),
});

export const PaymentCardIcons: Story = {
    render: () => (
        <IconGallery
            icons={paymentIconEntries}
            total={paymentIconEntries.length}
            error={null}
            getSnippet={getPaymentIconUsageSnippet}
        />
    ),
};

export const CountryFlags: Story = createFlagSetStory(
    () => import("country-flag-icons/react/3x2"),
    "country-flag-icons/react/3x2",
);
export const AntDesign: Story = createIconSetStory(() => import("react-icons/ai"), "Ai", "react-icons/ai");
export const BoxIcons: Story = createIconSetStory(() => import("react-icons/bi"), "Bi", "react-icons/bi");
export const BootstrapIcons: Story = createIconSetStory(() => import("react-icons/bs"), "Bs", "react-icons/bs");
export const CssGgIcons: Story = createIconSetStory(() => import("react-icons/cg"), "Cg", "react-icons/cg");
export const CircumIcons: Story = createIconSetStory(() => import("react-icons/ci"), "Ci", "react-icons/ci");
export const Devicons: Story = createIconSetStory(() => import("react-icons/di"), "Di", "react-icons/di");
export const FontAwesome: Story = createIconSetStory(() => import("react-icons/fa"), "Fa", "react-icons/fa");
export const FontAwesome6: Story = createIconSetStory(() => import("react-icons/fa6"), "Fa", "react-icons/fa6");
export const FlatColorIcons: Story = createIconSetStory(() => import("react-icons/fc"), "Fc", "react-icons/fc");
export const Feather: Story = createIconSetStory(() => import("react-icons/fi"), "Fi", "react-icons/fi");
export const GameIcons: Story = createIconSetStory(() => import("react-icons/gi"), "Gi", "react-icons/gi");
export const GithubOcticons: Story = createIconSetStory(() => import("react-icons/go"), "Go", "react-icons/go");
export const GrommetIcons: Story = createIconSetStory(() => import("react-icons/gr"), "Gr", "react-icons/gr");
export const HeroIcons: Story = createIconSetStory(() => import("react-icons/hi"), "Hi", "react-icons/hi");
export const HeroIcons2: Story = createIconSetStory(() => import("react-icons/hi2"), "Hi", "react-icons/hi2");
export const IcoMoonFree: Story = createIconSetStory(() => import("react-icons/im"), "Im", "react-icons/im");
export const Ionicons4: Story = createIconSetStory(() => import("react-icons/io"), "Io", "react-icons/io");
export const Ionicons5: Story = createIconSetStory(() => import("react-icons/io5"), "Io", "react-icons/io5");
export const LineAwesome: Story = createIconSetStory(() => import("react-icons/lia"), "Lia", "react-icons/lia");
export const Lucide: Story = createIconSetStory(() => import("react-icons/lu"), "Lu", "react-icons/lu");
export const MaterialDesignIcons: Story = createIconSetStory(() => import("react-icons/md"), "Md", "react-icons/md");
export const PhosphorIcons: Story = createIconSetStory(() => import("react-icons/pi"), "Pi", "react-icons/pi");
export const RemixIcons: Story = createIconSetStory(() => import("react-icons/ri"), "Ri", "react-icons/ri");
export const RadixIcons: Story = createIconSetStory(() => import("react-icons/rx"), "Rx", "react-icons/rx");
export const SimpleIcons: Story = createIconSetStory(() => import("react-icons/si"), "Si", "react-icons/si");
export const SimpleLineIcons: Story = createIconSetStory(() => import("react-icons/sl"), "Sl", "react-icons/sl");
export const TablerIcons: Story = createIconSetStory(() => import("react-icons/tb"), "Tb", "react-icons/tb");
export const ThemifyIcons: Story = createIconSetStory(() => import("react-icons/tfi"), "Tfi", "react-icons/tfi");
export const Typicons: Story = createIconSetStory(() => import("react-icons/ti"), "Ti", "react-icons/ti");
export const VSCodeIcons: Story = createIconSetStory(() => import("react-icons/vsc"), "Vsc", "react-icons/vsc");
export const WeatherIcons: Story = createIconSetStory(() => import("react-icons/wi"), "Wi", "react-icons/wi");

export const Palette: Story = {
    render: () => (
        <LazyIconGallery
            loader={() => import("react-icons/ai")}
            resolve={(mod, path) => getIcons(mod, "Ai", path)}
            importPath="react-icons/ai"
        />
    ),
};
