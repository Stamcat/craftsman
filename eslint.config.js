import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import sonarjs from "eslint-plugin-sonarjs";
import jsxA11y from "eslint-plugin-jsx-a11y";
import storybook from "eslint-plugin-storybook";
import eslintComments from "eslint-plugin-eslint-comments";
import prettierPlugin from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";

export default tseslint.config(
    { ignores: ["dist"] },
    {
        extends: [
            js.configs.recommended,
            ...tseslint.configs.recommended,
            sonarjs.configs.recommended,
            jsxA11y.flatConfigs.recommended,
        ],
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
            ecmaVersion: 2020,
            globals: globals.browser,
        },
        plugins: {
            "react-hooks": reactHooks,
            "react-refresh": reactRefresh,
            "eslint-comments": eslintComments,
            prettier: prettierPlugin,
        },
        rules: {
            ...reactHooks.configs.recommended.rules,
            "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
            "no-console": "warn",
            curly: ["error"],
            "no-duplicate-imports": ["error"],
            "consistent-return": ["error"],
            complexity: ["error", 15],
            "max-lines": ["error", 1000],
            "@typescript-eslint/no-empty-function": "warn",
            "max-params": ["error", 7],
            "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
            "@typescript-eslint/explicit-module-boundary-types": "off",
            "no-shadow": "off",
            "@typescript-eslint/no-shadow": ["error"],
            "eslint-comments/require-description": ["error", { ignore: [] }],
            "eslint-comments/disable-enable-pair": "error",
            "eslint-comments/no-aggregating-enable": "error",
            "eslint-comments/no-duplicate-disable": "error",
            "eslint-comments/no-unlimited-disable": "error",
            "eslint-comments/no-unused-enable": "error",
            "prettier/prettier": ["error", { endOfLine: "auto" }],
            "arrow-body-style": "off",
            "prefer-arrow-callback": "off",
        },
    },
    prettierConfig,
    ...storybook.configs["flat/recommended"],
    {
        files: ["scripts/**/*.{ts,tsx}"],
        rules: {
            "no-console": "off",
        },
    },
);
