import type { ComponentType } from "react";
import type { ToolEngineProps, ToolImplId } from "./types";

export type EngineLoader = () => Promise<{
  default: ComponentType<ToolEngineProps>;
}>;

const placeholderLoader: EngineLoader = () =>
  import("@/components/tool/ComingSoonEngine").then((mod) => ({
    default: mod.ComingSoonEngine,
  }));

/**
 * Lazy React engine map across all 51 developer tool engines.
 * Individual entries are swapped to real implementations across Phase 3.
 */
export const IMPL_LOADERS: Record<ToolImplId, EngineLoader> = {
  base64: placeholderLoader,
  "browser-info": placeholderLoader,
  "case-converter": placeholderLoader,
  "chmod-calculator": placeholderLoader,
  "clamp-generator": placeholderLoader,
  "code-format": placeholderLoader,
  "code-playground": placeholderLoader,
  "code-to-image": placeholderLoader,
  "color-tools": placeholderLoader,
  "contrast-checker": placeholderLoader,
  "cron-helper": placeholderLoader,
  "diff-checker": placeholderLoader,
  "encoding-converter": placeholderLoader,
  "favicon-generator": placeholderLoader,
  "formula-calculator": placeholderLoader,
  "git-tools": placeholderLoader,
  "hash-generator": placeholderLoader,
  "hex-viewer": placeholderLoader,
  "html-entities": placeholderLoader,
  "http-client": placeholderLoader,
  "http-status": placeholderLoader,
  "json-studio": () => import("@/components/engines/JsonStudioEngine"),
  "json-transform": () => import("@/components/engines/JsonTransformEngine"),
  "jwt-decoder": placeholderLoader,
  "jwt-generator": placeholderLoader,
  "key-generator": placeholderLoader,
  "keyboard-tester": placeholderLoader,
  "mime-lookup": placeholderLoader,
  "mock-data": placeholderLoader,
  "network-tools": placeholderLoader,
  "number-tools": placeholderLoader,
  "password-generator": placeholderLoader,
  "placeholder-image": placeholderLoader,
  reference: placeholderLoader,
  "regex-tester": placeholderLoader,
  "regex-tools": placeholderLoader,
  "slug-generator": placeholderLoader,
  "social-image": placeholderLoader,
  "sprite-sheet": placeholderLoader,
  "sql-formatter": placeholderLoader,
  "sql-tools": placeholderLoader,
  "text-to-pdf": placeholderLoader,
  "timestamp-converter": placeholderLoader,
  "totp-generator": placeholderLoader,
  "url-encoder": placeholderLoader,
  "url-tools": placeholderLoader,
  "user-agent": placeholderLoader,
  "uuid-generator": placeholderLoader,
  "whitespace-visualizer": placeholderLoader,
  "xml-formatter": () => import("@/components/engines/XmlFormatterEngine"),
  "yaml-formatter": () => import("@/components/engines/YamlFormatterEngine"),
};
