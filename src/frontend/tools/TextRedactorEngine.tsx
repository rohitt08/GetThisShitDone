"use client";

import { useMemo, useState } from "react";
import { Checkbox, DualPaneLayout, Input } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { redactSensitiveText } from "@backend/processors/social-text";

export default function TextRedactorEngine({ initialText }: ToolEngineProps) {
  const [input, setInput] = useState<string>(() => initialText ?? "");
  const [mask, setMask] = useState("[REDACTED]");
  const [emails, setEmails] = useState(true);
  const [phones, setPhones] = useState(true);
  const [cards, setCards] = useState(true);
  const [ips, setIps] = useState(true);
  const [secrets, setSecrets] = useState(true);

  const res = useMemo(
    () => redactSensitiveText(input, mask, { emails, phones, cards, ips, secrets }),
    [cards, emails, input, ips, mask, phones, secrets]
  );

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={res.redacted}
      inputLabel="Raw Text / Logs"
      outputLabel="Sanitized / Redacted Output"
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label="Replacement mask" value={mask} onChange={(e) => setMask(e.target.value)} className="h-8 w-32 font-mono text-[12px]" />
          <Checkbox checked={emails} onCheckedChange={setEmails} label="Emails" />
          <Checkbox checked={phones} onCheckedChange={setPhones} label="Phones" />
          <Checkbox checked={cards} onCheckedChange={setCards} label="Cards" />
          <Checkbox checked={ips} onCheckedChange={setIps} label="IPs" />
          <Checkbox checked={secrets} onCheckedChange={setSecrets} label="Tokens" />
        </div>
      }
      onSample={() =>
        setInput(
          "User: ada@example.com | Phone: +1 555-391-8821\nServer IP: 10.24.8.12 | Key: sk_live_demo99887766"
        )
      }
      onClear={() => setInput("")}
      downloadFilename="redacted.txt"
      showStats
      statusText={`${res.hitCount} sensitive tokens redacted`}
    />
  );
}
