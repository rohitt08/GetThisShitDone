import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

const NETWORK_RESTRICTION_GLOBALS = [
  {
    name: "fetch",
    message: "Outbound fetch() is forbidden in local tool modules.",
  },
  {
    name: "XMLHttpRequest",
    message: "XMLHttpRequest is forbidden in local tool modules.",
  },
  {
    name: "WebSocket",
    message: "WebSocket is forbidden in local tool modules.",
  },
  {
    name: "EventSource",
    message: "EventSource is forbidden in local tool modules.",
  },
];

const NETWORK_RESTRICTION_PROPERTIES = [
  {
    object: "navigator",
    property: "sendBeacon",
    message: "navigator.sendBeacon is forbidden in tool modules.",
  },
  {
    object: "globalThis",
    property: "fetch",
    message: "globalThis.fetch is forbidden in local tool modules.",
  },
  {
    object: "window",
    property: "fetch",
    message: "window.fetch is forbidden in local tool modules.",
  },
  {
    object: "self",
    property: "fetch",
    message: "self.fetch is forbidden in local tool modules.",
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
      "src/backend/processors/**/*.{ts,tsx}",
      "src/frontend/tools/**/*.{ts,tsx}",
      "src/frontend/workspace/**/*.{ts,tsx}",
      "src/backend/workers/**/*.ts",
    ],
    rules: {
      "no-restricted-globals": ["error", ...NETWORK_RESTRICTION_GLOBALS],
      "no-restricted-properties": ["error", ...NETWORK_RESTRICTION_PROPERTIES],
    },
  },
  {
    files: ["src/backend/processors/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "react",
              message: "Pure modules under src/backend/processors must remain framework-agnostic.",
            },
            {
              name: "react-dom",
              message: "Pure modules under src/backend/processors must remain framework-agnostic.",
            },
          ],
          patterns: [
            {
              group: ["next/*"],
              message: "Pure modules under src/backend/processors must not import next/*.",
            },
          ],
        },
      ],
    },
  },
  {
    // Explicit documented exception: http-client performs user-initiated browser fetch() calls.
    files: ["src/backend/processors/http-client.ts"],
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
