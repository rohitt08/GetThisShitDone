import type { SegmentOption } from "@frontend/components/Toggle";

export type StudioView = "raw" | "tree" | "table" | "schema" | "yaml" | "csv";

export const STUDIO_VIEW_TABS: readonly SegmentOption<StudioView>[] = [
  { value: "raw", label: "Raw" },
  { value: "tree", label: "Tree" },
  { value: "table", label: "Table" },
  { value: "schema", label: "Schema" },
  { value: "yaml", label: "YAML" },
  { value: "csv", label: "CSV" },
];

export const STUDIO_SAMPLE_JSON = JSON.stringify(
  {
    service: "getthisshitdone-api",
    version: 3,
    active: true,
    createdAt: "2026-12-08T12:00:00Z",
    owner: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      email: "dev@example.com",
      homepage: "https://getthisshitdone.com",
    },
    endpoints: [
      { method: "GET", path: "/v1/tools", rateLimit: 120, public: true },
      { method: "POST", path: "/v1/validate", rateLimit: 60, public: false },
    ],
  },
  null,
  2
);

export function resolveInitialStudioView(
  preset?: Record<string, string | number | boolean>
): StudioView {
  const v = preset?.view;
  if (
    v === "raw" ||
    v === "tree" ||
    v === "table" ||
    v === "schema" ||
    v === "yaml" ||
    v === "csv"
  ) {
    return v;
  }
  return "raw";
}
