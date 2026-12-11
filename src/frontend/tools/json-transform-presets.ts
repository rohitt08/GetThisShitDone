import type { JsonTransformOp } from "@backend/processors/json";

export const OP_LABELS: Record<JsonTransformOp, string> = {
  minify: "Minify JSON",
  sort: "Sort Keys",
  flatten: "Flatten JSON",
  unflatten: "Unflatten JSON",
  escape: "Escape String",
  unescape: "Unescape String",
  path: "JSONPath Query",
  typescript: "To TypeScript",
};

export const TRANSFORM_SAMPLES: Record<JsonTransformOp, string> = {
  minify: JSON.stringify(
    { name: "getthisshitdone", version: 2, features: ["local", "offline", "fast"], meta: { tools: 548 } },
    null,
    2
  ),
  sort: JSON.stringify(
    { zebra: true, alpha: { delta: 4, beta: 2 }, items: [{ z: 1, a: 2 }] },
    null,
    2
  ),
  flatten: JSON.stringify(
    { user: { name: "Ada Lovelace", address: { city: "London", zip: "SW1A" } }, roles: ["admin", "dev"] },
    null,
    2
  ),
  unflatten: JSON.stringify(
    { "user.name": "Ada Lovelace", "user.address.city": "London", "roles.0": "admin", "roles.1": "dev" },
    null,
    2
  ),
  escape: '<h1>Hello "GetThisShitDone"</h1>\n<p>Line 2\tIndented</p>',
  unescape: '"<h1>Hello \\"GetThisShitDone\\"</h1>\\n<p>Line 2\\tIndented</p>"',
  path: JSON.stringify(
    {
      store: {
        book: [
          { title: "Clean Code", author: "Robert Martin", price: 29.99 },
          { title: "The Pragmatic Programmer", author: "Andrew Hunt", price: 34.5 },
          { title: "Design Patterns", author: "Gang of Four", price: 12.95 },
        ],
      },
    },
    null,
    2
  ),
  typescript: JSON.stringify(
    {
      id: 42,
      name: "Workspace",
      tags: ["json", "ts"],
      owner: { email: "ada@example.com", "is-verified": true },
      members: [
        { id: 1, role: "admin" },
        { id: 2, role: "editor", nickname: "ed" },
      ],
    },
    null,
    2
  ),
};

export const TRANSFORM_DOWNLOADS: Record<JsonTransformOp, { filename: string; mime: string }> = {
  minify: { filename: "minified.json", mime: "application/json;charset=utf-8" },
  sort: { filename: "sorted.json", mime: "application/json;charset=utf-8" },
  flatten: { filename: "flattened.json", mime: "application/json;charset=utf-8" },
  unflatten: { filename: "unflattened.json", mime: "application/json;charset=utf-8" },
  escape: { filename: "escaped.txt", mime: "text/plain;charset=utf-8" },
  unescape: { filename: "unescaped.txt", mime: "text/plain;charset=utf-8" },
  path: { filename: "jsonpath-matches.json", mime: "application/json;charset=utf-8" },
  typescript: { filename: "types.ts", mime: "text/typescript;charset=utf-8" },
};

export const JSONPATH_PRESETS = [
  "$.store.book[*].title",
  "$..author",
  "$.store.book[?(@.price < 15)]",
  "$.store.book[0:2]",
] as const;
