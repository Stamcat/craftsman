/**
 * Compares craftsman's implemented components against shadcn/ui's public registry
 * and writes a parity report. Pure data fetch/diff — no AI calls.
 *
 * Usage: npx tsx scripts/shadcnParity.ts [--out <path>]
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(dirname, "..");
const COMPONENTS_DIR = path.join(ROOT, "src/components");
const REGISTRY_URL = "https://ui.shadcn.com/r/index.json";
const DEFAULT_OUT = path.join(ROOT, "shadcn-parity-report.md");
const WONT_BUILD_PATH = path.join(dirname, "shadcnParity.wontbuild.json");
const ALIASES_PATH = path.join(dirname, "shadcnParity.aliases.json");

interface RegistryEntry {
    name: string;
    type: string;
}

// Persisted so re-running the generator doesn't wipe out components we've deliberately decided to skip.
function readWontBuild(): Record<string, string> {
    if (!fs.existsSync(WONT_BUILD_PATH)) {
        return {};
    }
    return JSON.parse(fs.readFileSync(WONT_BUILD_PATH, "utf-8"));
}

// Components whose implementation satisfies a shadcn registry entry under a different name/shape
// than naive kebab-casing would suggest. Keyed by the craftsman folder name; see shadcnParity.aliases.json.
function readAliases(): Record<string, string[]> {
    if (!fs.existsSync(ALIASES_PATH)) {
        return {};
    }
    return JSON.parse(fs.readFileSync(ALIASES_PATH, "utf-8"));
}

function parseArgs(argv: string[]) {
    const outIndex = argv.indexOf("--out");
    return {
        outPath: outIndex !== -1 && argv[outIndex + 1] ? path.resolve(argv[outIndex + 1]) : DEFAULT_OUT,
    };
}

function toKebabCase(name: string): string {
    return name
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
        .toLowerCase();
}

function shadcnNamesFor(folder: string, aliases: Record<string, string[]>): string[] {
    return aliases[folder] ?? [toKebabCase(folder)];
}

// A component folder is a leaf directory whose name matches a same-named .tsx file inside it.
function findComponentFolders(dir: string): string[] {
    const found: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isDirectory()) {
            continue;
        }
        const entryPath = path.join(dir, entry.name);
        const ownFile = path.join(entryPath, `${entry.name}.tsx`);
        if (fs.existsSync(ownFile)) {
            found.push(entry.name);
        } else {
            found.push(...findComponentFolders(entryPath));
        }
    }
    return found;
}

async function fetchShadcnRegistry(): Promise<RegistryEntry[]> {
    const response = await fetch(REGISTRY_URL);
    if (!response.ok) {
        throw new Error(`Failed to fetch shadcn registry: ${response.status} ${response.statusText}`);
    }
    return response.json();
}

async function main() {
    const { outPath } = parseArgs(process.argv.slice(2));

    const registry = await fetchShadcnRegistry();
    const shadcnNames = registry
        .filter((entry) => entry.type === "registry:ui")
        .map((entry) => entry.name)
        .sort();

    const craftsmanFolders = findComponentFolders(COMPONENTS_DIR);
    const aliases = readAliases();
    const craftsmanNameSet = new Set(craftsmanFolders.flatMap((folder) => shadcnNamesFor(folder, aliases)));

    const wontBuild = readWontBuild();

    const implemented = shadcnNames.filter((name) => craftsmanNameSet.has(name));
    const missing = shadcnNames.filter((name) => !craftsmanNameSet.has(name) && !(name in wontBuild));
    const skipped = shadcnNames.filter((name) => name in wontBuild);
    const extras = craftsmanFolders
        .filter((folder) => !shadcnNamesFor(folder, aliases).some((name) => shadcnNames.includes(name)))
        .sort();

    const total = shadcnNames.length;
    const coveragePct = total === 0 ? 0 : Math.round((implemented.length / total) * 100);

    const lines: string[] = [];
    lines.push("# shadcn/ui parity report");
    lines.push("");
    lines.push(`Generated: ${new Date().toISOString()}`);
    lines.push("");
    lines.push(`Coverage: ${implemented.length}/${total} shadcn components (${coveragePct}%)`);
    lines.push("");
    lines.push(`## Implemented (${implemented.length})`);
    lines.push("");
    lines.push(implemented.length ? implemented.map((name) => `- ${name}`).join("\n") : "_None_");
    lines.push("");
    lines.push(`## Missing (${missing.length})`);
    lines.push("");
    lines.push(missing.length ? missing.map((name) => `- ${name}`).join("\n") : "_None_");
    lines.push("");
    lines.push(`## Won't build (${skipped.length})`);
    lines.push("");
    lines.push(
        skipped.length ? skipped.map((name) => `- ${name} — ${wontBuild[name]}`).join("\n") : "_None_",
    );
    lines.push("");
    lines.push(`## craftsman-only components not in shadcn's registry (${extras.length})`);
    lines.push("");
    lines.push(extras.length ? extras.map((name) => `- ${name}`).join("\n") : "_None_");
    lines.push("");

    fs.writeFileSync(outPath, lines.join("\n"));

    console.log(`Coverage: ${implemented.length}/${total} shadcn components (${coveragePct}%)`);
    console.log(`Missing: ${missing.length}`);
    console.log(`Report written to ${path.relative(ROOT, outPath)}`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
