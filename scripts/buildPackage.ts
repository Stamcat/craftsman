import fse from "fs-extra";
import path from "path";
import { compile } from "sass-embedded";
import { EXPORTS, PACKAGE_EXPORTS } from "../exports";

// DO NOT DELETE THIS FILE
// This file is used by build system to build a clean npm package with the
// compiled js files in the root of the package.
// It will not be included in the npm package.
const getComponentFolder = () => {
    return EXPORTS.Components;
};

const getComponentIndexPath = () => {
    const componentFolder = getComponentFolder();

    if (!componentFolder) {
        return undefined;
    }

    return path.join(process.cwd(), "src", componentFolder, "index.ts");
};

const getComponentExports = () => {
    const componentIndexPath = getComponentIndexPath();

    if (!componentIndexPath || !fse.existsSync(componentIndexPath)) {
        return [] as string[];
    }

    const indexSource = fse.readFileSync(componentIndexPath, "utf-8");
    // eslint-disable-next-line sonarjs/super-linear-regex -- fixed `{`/`}`/quote literals bound each `\s*`/`\w+` run, no ambiguous backtracking
    const exportRegex = /^\s*export\s*\{\s*(\w+)\s*\}\s*from\s*["'][^"']+["'];?\s*$/gm;
    const exports: string[] = [];
    let match: RegExpExecArray | null = exportRegex.exec(indexSource);

    while (match) {
        exports.push(match[1]);
        match = exportRegex.exec(indexSource);
    }
    return exports;
};

const createPackageJson = () => {
    const buildExportsMap = (componentNames: string[]) => {
        const componentsFolder = getComponentFolder();

        const subpathExports = componentNames.reduce<Record<string, { types: string; default: string }>>(
            (acc, componentName) => {
                acc[`./${componentName}`] = {
                    types: `./src/${componentsFolder}/${componentName}/${componentName}.d.ts`,
                    default: `./src/${componentsFolder}/${componentName}/${componentName}.esm.js`,
                };
                return acc;
            },
            {},
        );

        return {
            ...PACKAGE_EXPORTS,
            ...subpathExports,
        };
    };

    // copy package file into destination folder
    const pkgSrc = path.join(process.cwd(), "package.json");
    const source = fse.readFileSync(pkgSrc).toString("utf-8");
    const sourceObj = JSON.parse(source);

    // keep publish guard script in dist package
    const prepublishOnly = sourceObj?.scripts?.prepublishOnly;
    sourceObj.scripts = prepublishOnly ? { prepublishOnly } : {};
    sourceObj.devDependencies = {};
    sourceObj.main = "./Components.esm.js";
    const componentsFolder = getComponentFolder();
    sourceObj.types = `./src/${componentsFolder}/index.d.ts`;
    const componentExports = getComponentExports();
    if (componentExports.length > 0) {
        sourceObj.exports = buildExportsMap(componentExports);
    } else {
        delete sourceObj.exports;
    }

    const pkgDest = path.join(process.cwd(), "dist", "package.json");
    console.log(`writing ${pkgSrc} to ${pkgDest}`);
    const pkgSrcBuffer = Buffer.from(JSON.stringify(sourceObj, null, 2), "utf-8");
    fse.writeFileSync(pkgDest, pkgSrcBuffer);

    console.log("package.json file created");
};
const copyFile = (name: string) => {
    const readmeSrc = path.join(process.cwd(), name);
    const readmeDest = path.join(process.cwd(), "dist", name);
    console.log(`writing ${readmeSrc} to ${readmeDest}`);

    const ignoreFile = fse.readFileSync(readmeSrc).toString("utf-8");
    const src = Buffer.from(ignoreFile, "utf-8");
    fse.writeFileSync(readmeDest, src as never);

    console.log("readme file created");
};
const copyPrepublishScript = () => {
    const scriptSrc = path.join(process.cwd(), "scripts", "prepublishCheck.js");
    const scriptDest = path.join(process.cwd(), "dist", "scripts", "prepublishCheck.js");

    if (!fse.existsSync(scriptSrc)) {
        console.log(`publish guard script not found: ${scriptSrc}`);
        return;
    }

    console.log(`writing ${scriptSrc} to ${scriptDest}`);
    fse.ensureDirSync(path.dirname(scriptDest));
    fse.copyFileSync(scriptSrc, scriptDest);
    console.log("publish guard script copied");
};
const createIgnoreFile = () => {
    const ignoreSrc = path.join(process.cwd(), ".npmignore");
    const ignoreDest = path.join(process.cwd(), "dist", ".npmignore");
    console.log(`writing ${ignoreSrc} to ${ignoreDest}`);

    const ignoreFile = fse.readFileSync(ignoreSrc).toString("utf-8");
    const src = Buffer.from(ignoreFile, "utf-8");
    fse.writeFileSync(ignoreDest, src);

    console.log("ignore file created");
};
// dirs never shipped in the published package (docs-only, not referenced by any export)
const SKIP_DIRS = [path.join("src", "stories")];

const fromDir = (startPath: string, filter: string) => {
    console.log("Starting from dir " + startPath + "/");

    if (!fse.existsSync(startPath)) {
        console.log("no dir ", startPath);
        return;
    }

    if (SKIP_DIRS.includes(startPath)) {
        console.log("-- skipping: ", startPath);
        return;
    }

    const files = fse.readdirSync(startPath);
    for (const element of files) {
        const filename = path.join(startPath, element);
        const stat = fse.lstatSync(filename);
        if (stat.isDirectory()) {
            fromDir(filename, filter); //recurse
        } else if (filename.indexOf(filter) >= 0) {
            console.log("-- found: ", filename);
            const newPath = path.join(process.cwd(), "dist", filename);

            fse.copy(filename, newPath, (err: unknown) => {
                if (err) {
                    console.log("an error");
                    console.log(err);
                }
            });
        }
    }
};
const copyExtension = (filePath: string, arr: string[]) => {
    arr.forEach((ext) => {
        fromDir(filePath, ext);
    });
};

// top-level entries (relative to the copied dir's root) that are dev-only tooling,
// never imported at runtime, and shouldn't bloat the published dist output
const COPY_DIR_EXCLUDES = [
    "src/stories",
    "package-lock.json",
    ".storybook",
    ".github",
    ".vscode",
    ".githooks",
    ".editorconfig",
    ".eslintrc.json",
    "eslint.config.js",
    ".gitignore",
    ".npmrc",
    ".prettierrc",
    "socket.yml",
    "tsconfig.json",
    "tsconfig-build.json",
    "tsconfig-storybook.json",
    "vite.config.ts",
    "vitest.shims.d.ts",
    "scripts",
    "buildPackage.ts",
    "CHANGELOG.md",
    "public",
];

const copyDir = (srcRelPath: string, destRelPath: string) => {
    const srcDir = path.join(process.cwd(), srcRelPath);

    if (!fse.existsSync(srcDir)) {
        console.log(`skill dir not found: ${srcDir}`);
        return;
    }

    const destDir = path.join(process.cwd(), "dist", destRelPath);
    console.log(`copying ${srcDir} to ${destDir}`);
    fse.copySync(srcDir, destDir, {
        filter: (src) => {
            const rel = path.relative(srcDir, src).split(path.sep).join("/");
            return !COPY_DIR_EXCLUDES.some((excluded) => rel === excluded || rel.startsWith(`${excluded}/`));
        },
    });
};

const collectFiles = (dir: string, predicate: (filename: string) => boolean, acc: string[] = []) => {
    for (const entry of fse.readdirSync(dir)) {
        const fullPath = path.join(dir, entry);
        if (fse.lstatSync(fullPath).isDirectory()) {
            collectFiles(fullPath, predicate, acc);
        } else if (predicate(fullPath)) {
            acc.push(fullPath);
        }
    }
    return acc;
};

// vite-plugin-lib-inject-css extracts each component's compiled CSS next to its .esm.js; Node's
// native ESM/CJS loader has no handler for `.css` imports, so these are consolidated into a single
// dist/styles.css (see exports.ts) instead of being imported directly by the compiled component JS.
// globalStyles.scss is compiled in and prepended too, so consumers need exactly one CSS import
// instead of a plain-CSS import plus a separately-compiled Sass side-effect import. The raw .scss
// (and _config.scss) stay published separately for consumers who want to override Sass variables
// (see src/styles/_config.scss) and recompile themselves instead of using the default dist/styles.css.
const consolidateCompiledStyles = () => {
    const distDir = path.join(process.cwd(), "dist");

    if (!fse.existsSync(distDir)) {
        console.log("no dist dir, skipping style consolidation");
        return;
    }

    const cssFiles = collectFiles(distDir, (f) => f.endsWith(".css")).sort();

    if (cssFiles.length === 0) {
        console.log("no compiled css files found, skipping style consolidation");
        return;
    }

    const globalStylesPath = path.join(process.cwd(), "src", "styles", "global", "globalStyles.scss");
    const compiledGlobalStyles = fse.existsSync(globalStylesPath) ? compile(globalStylesPath).css.trim() : "";

    // globalStyles.scss's own `@layer cf-base, cf-component, cf-theme;` order statement must land
    // before any `@layer cf-component { ... }` block, so it goes first; the component stylesheets
    // after it only declare `@layer cf-component` blocks with no competing order statement
    const combined = [compiledGlobalStyles, ...cssFiles.map((f) => fse.readFileSync(f, "utf-8").trim())]
        .filter(Boolean)
        .join("\n\n");
    fse.writeFileSync(path.join(distDir, "styles.css"), `${combined}\n`);
    cssFiles.forEach((f) => fse.removeSync(f));

    console.log(`consolidated globalStyles.scss + ${cssFiles.length} compiled stylesheet(s) into dist/styles.css`);
};

// the side-effect import left behind by vite-plugin-lib-inject-css; bundlers resolve it at build
// time, but Node's native loader throws ERR_UNKNOWN_FILE_EXTENSION on a raw `.css` import
const CSS_IMPORT_STATEMENT = /import\s*['"][^'"]+\.css['"];?/g;
const EMPTY_CSS_COMMENT = /\/\*\s*empty css[\s\S]*?\*\//g;

const stripCompiledCssImports = () => {
    const distDir = path.join(process.cwd(), "dist");

    if (!fse.existsSync(distDir)) {
        return;
    }

    const jsFiles = collectFiles(distDir, (f) => f.endsWith(".js") || f.endsWith(".mjs"));
    let strippedCount = 0;

    for (const file of jsFiles) {
        const source = fse.readFileSync(file, "utf-8");
        const stripped = source.replace(CSS_IMPORT_STATEMENT, "").replace(EMPTY_CSS_COMMENT, "");
        if (stripped !== source) {
            fse.writeFileSync(file, stripped);
            strippedCount += 1;
        }
    }

    console.log(`stripped compiled css imports from ${strippedCount} file(s)`);
};

export class PackageBuilder {
    static main() {
        console.log("Beginning Build");
        createPackageJson();
        copyPrepublishScript();
        createIgnoreFile();
        copyExtension("src", [".scss", ".css", ".png", ".jpg", ".ttf", ".bin", ".md"]);
        copyFile("README.md");
        copyFile("AGENTS.md");
        // ships alongside root AGENTS.md so its relative skill links resolve
        copyDir("skills", "skills");
        // must run after copyExtension (which recopies the raw .scss sources, not the compiled
        // .css) so only vite's compiled-CSS output and its side-effect imports are touched
        consolidateCompiledStyles();
        stripCompiledCssImports();
    }
}
