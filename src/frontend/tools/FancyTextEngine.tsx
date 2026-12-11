"use client";

import { useMemo, useState } from "react";
import { CopyButton, InspectorSection, InspectorValidatorLayout, Textarea } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { fancyToPlainText, renderFancyStyle, type FancyStyle } from "@backend/processors/fancy-text";

const STYLES: Array<{ id: FancyStyle; label: string }> = [
  { id: "bold", label: "𝐁𝐨𝐥𝐝 𝐒𝐞𝐫𝐢𝐟" },
  { id: "italic", label: "𝐼𝑡𝑎𝑙𝑖𝑐" },
  { id: "bold-italic", label: "𝑩𝒐𝒍𝒅 𝑰𝒕𝒂𝒍𝒊𝒄" },
  { id: "script", label: "𝓢𝓬𝓻𝓲𝓹𝓽 / 𝓒𝓾𝓻𝓼𝓲𝓿𝓮" },
  { id: "monospace", label: "𝙼𝚘𝚗𝚘𝚜𝚙𝚊𝚌𝚎" },
  { id: "double-struck", label: "𝔻𝕠𝕦𝕓𝕝𝕖-𝕊𝕥𝕣𝕦𝕔𝕜" },
  { id: "small-caps", label: "ꜱᴍᴀʟʟ ᴄᴀᴘꜱ" },
  { id: "circled", label: "Ⓑⓤⓑⓑⓛⓔ" },
  { id: "strikethrough", label: "S̶t̶r̶i̶k̶e̶t̶h̶r̶o̶u̶g̶h̶" },
  { id: "upside-down", label: "uʍop ǝpᴉsd∩" },
];

export default function FancyTextEngine({ preset, initialText }: ToolEngineProps) {
  const isPlainReverse = preset?.dir === "plain";
  const [text, setText] = useState<string>(() =>
    initialText ?? (isPlainReverse ? "𝐇𝐞𝐥𝐥𝐨 𝐆𝐓𝐒𝐃" : "Hello GetThisShitDone 2026")
  );

  const styledList = useMemo(() => {
    const focusStyle = typeof preset?.style === "string" ? preset.style : null;
    const ordered = focusStyle
      ? [...STYLES].sort((a, b) => (a.id === focusStyle ? -1 : b.id === focusStyle ? 1 : 0))
      : STYLES;
    return ordered.map((s) => ({ ...s, value: renderFancyStyle(text, s.id) }));
  }, [preset?.style, text]);

  const plainOutput = useMemo(() => fancyToPlainText(text), [text]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Textarea
          aria-label="Text to stylize"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type text to convert to Unicode styles or normalize back to plain ASCII..."
          className="min-h-[95px]"
        />
      }
      onSample={() => setText(isPlainReverse ? "𝓗𝓮𝓵𝓵𝓸 𝓖𝓣𝓢𝓓 — ꜱᴍᴀʟʟ ᴄᴀᴘꜱ" : "Everything runs in your browser!")}
      onClear={() => setText("")}
      copyValue={isPlainReverse ? plainOutput : styledList[0]?.value ?? ""}
      statusText={`${styledList.length} Unicode styles`}
    >
      {isPlainReverse ? (
        <InspectorSection title="Normalized Plain Text" copyValue={plainOutput}>
          <p className="font-mono text-[15px] text-[var(--ink)]">{plainOutput || "—"}</p>
        </InspectorSection>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {styledList.map((item) => (
            <div key={item.id} className="card flex items-center justify-between gap-3 p-3.5">
              <div className="min-w-0">
                <p className="label">{item.label}</p>
                <p className="mt-1 truncate text-[16px] text-[var(--ink)]">{item.value || "—"}</p>
              </div>
              <CopyButton value={item.value} />
            </div>
          ))}
        </div>
      )}
    </InspectorValidatorLayout>
  );
}
