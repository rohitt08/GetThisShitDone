import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

const NETWORK_RESTRICTION_GLOBALS = [
  {
    name: "fetch",
    message: "Outbound fetch() is forbidden in local tool modules (rules.md Section 2).",
  },
  {
    name: "XMLHttpRequest",
    message: "XMLHttpRequest is forbidden in local tool modules (rules.md Section 2).",
  },
  {
    name: "WebSocket",
    message: "WebSocket is forbidden in local tool modules (rules.md Section 2).",
  },
  {
    name: "EventSource",
    message: "EventSource is forbidden in local tool modules (rules.md Section 2).",
  },
];

const NETWORK_RESTRICTION_PROPERTIES = [
  {
    object: "navigator",
    property: "sendBeacon",
    message: "navigator.sendBeacon is forbidden in tool modules (rules.md Section 2).",
  },
  {
    object: "globalThis",
    property: "fetch",
    message: "globalThis.fetch is forbidden in local tool modules (rules.md Section 2).",
  },
  {
    object: "window",
    property: "fetch",
    message: "window.fetch is forbidden in local tool modules (rules.md Section 2).",
  },
  {
    object: "self",
    property: "fetch",
    message: "self.fetch is forbidden in local tool modules (rules.md Section 2).",
  },
];

const config = [
  {
    ignores: [
      ".next/**",
      ".wrangler/**",
      "out/**",
      "node_modules/**",
      "next-env.d.ts",
      "playwright-report/**",
      "test-results/**",
      "public/pdf.worker.min.mjs",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  nextPlugin.flatConfig.coreWebVitals,
  jsxA11y.flatConfigs.recommended,
  {
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-check": false,
          "ts-expect-error": "allow-with-description",
        },
      ],
      "@typescript-eslint/consistent-type-imports": [
        "warn",
        { prefer: "type-imports" },
      ],
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
    },
  },
  {
    files: [
      "src/lib/tools/**/*.{ts,tsx}",
      "src/components/engines/**/*.{ts,tsx}",
      "src/components/tool/**/*.{ts,tsx}",
      "src/components/tools/**/*.{ts,tsx}",
      "src/workers/**/*.ts",
    ],
    rules: {
      "no-restricted-globals": ["error", ...NETWORK_RESTRICTION_GLOBALS],
      "no-restricted-properties": ["error", ...NETWORK_RESTRICTION_PROPERTIES],
    },
  },
  {
    files: ["src/lib/tools/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "react",
              message: "Pure modules under src/lib/tools must remain framework-agnostic (rules.md Section 1.2).",
            },
            {
              name: "react-dom",
              message: "Pure modules under src/lib/tools must remain framework-agnostic (rules.md Section 1.2).",
            },
          ],
          patterns: [
            {
              group: ["next/*"],
              message: "Pure modules under src/lib/tools must not import next/* (rules.md Section 1.2).",
            },
          ],
        },
      ],
    },
  },
  {
    // Explicit documented exception: http-client performs user-initiated browser fetch() calls.
    files: ["src/lib/tools/http-client.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        ...NETWORK_RESTRICTION_GLOBALS.filter((g) => g.name !== "fetch"),
      ],
      "no-restricted-properties": [
        "error",
        ...NETWORK_RESTRICTION_PROPERTIES.filter((p) => p.property !== "fetch"),
      ],
    },
  },
  {
    // Service Worker runtime globals for public/sw.js
    files: ["public/sw.js"],
    languageOptions: {
      globals: {
        self: "readonly",
        caches: "readonly",
        fetch: "readonly",
        Response: "readonly",
        URL: "readonly",
      },
    },
  },
];

export default config;
