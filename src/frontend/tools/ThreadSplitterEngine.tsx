"use client";

import { useMemo, useState } from "react";
import { Checkbox, CopyButton, GeneratorBuilderLayout, Select, Textarea } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { splitIntoThread } from "@backend/processors/social-text";

export default function ThreadSplitterEngine({ initialText }: ToolEngineProps) {
  const [text, setText] = useState<string>(
    () =>
      initialText ??
      "Writing long updates works best when each post stays concise. Thread Splitter splits at sentence boundaries so ideas never break mid-word. Everything runs cleanly inside your browser with zero tracking or uploads. Try adjusting the character cap for X, Bluesky, Threads, or Mastodon."
  );
  const [maxChars, setMaxChars] = useState(280);
  const [numbered, setNumbered] = useState(true);

  const posts = useMemo(() => splitIntoThread(text, maxChars, numbered), [maxChars, numbered, text]);

  return (
    <GeneratorBuilderLayout
      controlsTitle="Thread Format Settings"
      controls={
        <div className="space-y-3">
          <div>
            <label htmlFor="thread-cap" className="text-[12px] font-semibold">Platform Limit</label>
            <Select id="thread-cap" value={String(maxChars)} onChange={(e) => setMaxChars(Number(e.target.value) || 280)}>
              <option value="280">X / Twitter (280 chars)</option>
              <option value="300">Bluesky (300 chars)</option>
              <option value="500">Threads / Mastodon (500 chars)</option>
            </Select>
          </div>
          <Checkbox checked={numbered} onCheckedChange={setNumbered} label="Append numbering (1/N)" />
          <div>
            <label htmlFor="thread-src" className="text-[12px] font-semibold">Long-Form Draft</label>
            <Textarea id="thread-src" value={text} onChange={(e) => setText(e.target.value)} className="min-h-[160px]" />
          </div>
        </div>
      }
      onSample={() =>
        setText(
          "1. Local tools load instantaneously without round-trips. 2. IndexedDB and Web Workers keep heavy tasks silky smooth on any device. 3. With GetThisShitDone, your sensitive documents, keys, and images never leave localhost."
        )
      }
      onClear={() => setText("")}
      outputTitle="Thread Posts"
      outputBadge={`${posts.length} posts`}
      items={posts.map((p, idx) => ({ id: `${idx}`, label: `Post ${idx + 1} (${p.length}/${maxChars})`, value: p }))}
      copyAllValue={posts.join("\n\n---\n\n")}
      downloadValue={posts.join("\n\n---\n\n")}
      downloadFilename="thread.txt"
      belowFold={
        posts.length > 0 ? (
          <div className="flex justify-end">
            <CopyButton value={posts[0] ?? ""} label="Copy first post" />
          </div>
        ) : null
      }
      statusText={`Split into ${posts.length} posts`}
    />
  );
}
