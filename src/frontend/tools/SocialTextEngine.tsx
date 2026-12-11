"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout, InspectorMetricGrid, SegmentedControl } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  buildHashtags,
  formatSocialCaption,
  SOCIAL_PLATFORM_LIMITS,
} from "@backend/processors/social-text";

type SocialMode = "counter" | "caption" | "hashtags";

export default function SocialTextEngine({ preset, initialText }: ToolEngineProps) {
  const initMode: SocialMode =
    preset?.mode === "caption" || preset?.mode === "hashtags" ? (preset.mode as SocialMode) : "counter";

  const [mode, setMode] = useState<SocialMode>(initMode);
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const output = useMemo(() => {
    if (!input) return "";
    if (mode === "hashtags") return buildHashtags(input);
    if (mode === "caption") return formatSocialCaption(input);
    return input;
  }, [input, mode]);

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel={mode === "hashtags" ? "Topics / Keywords" : "Post / Caption Draft"}
      outputLabel={mode === "hashtags" ? "Generated #CamelCase Hashtags" : mode === "caption" ? "Instagram-Safe Formatted Caption" : "Character Summary"}
      controls={
        <SegmentedControl
          ariaLabel="Social text mode"
          options={[
            { value: "counter", label: "Character Limits" },
            { value: "caption", label: "Line Break Caption" },
            { value: "hashtags", label: "#Hashtag Builder" },
          ]}
          value={mode}
          onChange={setMode}
        />
      }
      onSample={() =>
        setInput(
          mode === "hashtags"
            ? "web development, local tools, privacy first, javascript typescript"
            : "Launching GetThisShitDone today!\n\nEvery tool runs directly inside your browser with zero uploads.\n\nTry it locally and share your feedback."
        )
      }
      onClear={() => setInput("")}
      downloadFilename="social-post.txt"
      showStats
      statusText={`${input.length} characters`}
      belowFold={
        <InspectorMetricGrid
          metrics={SOCIAL_PLATFORM_LIMITS.map((p) => ({
            label: p.name,
            value: `${input.length} / ${p.limit}`,
            tone: input.length > p.limit ? "error" : "success",
          }))}
        />
      }
    />
  );
}
