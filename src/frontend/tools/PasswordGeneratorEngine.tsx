"use client";

import { useCallback, useEffect, useState } from "react";
import { Checkbox, GeneratorBuilderLayout, Input, Select } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  generateSecretItems,
  type PasswordOptions,
  type SecretGenMode,
} from "@backend/processors/password";

function resolveMode(preset?: Record<string, string | number | boolean>): SecretGenMode {
  const m = preset?.mode;
  if (
    m === "passphrase" ||
    m === "random" ||
    m === "secret" ||
    m === "hex" ||
    m === "base64" ||
    m === "pin"
  ) {
    return m;
  }
  return "password";
}

export default function PasswordGeneratorEngine({ preset }: ToolEngineProps) {
  const [opts, setOpts] = useState<PasswordOptions>(() => ({
    mode: resolveMode(preset),
    length: preset?.mode === "pin" ? 6 : preset?.mode === "secret" ? 32 : 20,
    count: 5,
    uppercase: true,
    lowercase: true,
    digits: true,
    symbols: preset?.mode !== "random" && preset?.mode !== "secret",
    excludeAmbiguous: false,
    wordCount: 4,
    separator: "-",
    capitalizeWords: false,
    prefix: "uk_live_",
  }));

  const [generated, setGenerated] = useState<{ items: string[]; entropyBits: number }>({
    items: [],
    entropyBits: 0,
  });

  const refresh = useCallback((nextOpts: PasswordOptions) => {
    setGenerated(generateSecretItems(nextOpts));
  }, []);

  useEffect(() => {
    refresh(opts);
  }, [opts, refresh]);

  const strengthLabel =
    generated.entropyBits >= 100
      ? "Very strong"
      : generated.entropyBits >= 64
        ? "Strong"
        : generated.entropyBits >= 40
          ? "Moderate"
          : "Basic";

  return (
    <GeneratorBuilderLayout
      controlsTitle="Generator Options"
      controls={
        <div className="space-y-3">
          <div>
            <label htmlFor="pw-mode" className="text-[12px] font-semibold">Mode</label>
            <Select
              id="pw-mode"
              value={opts.mode}
              onChange={(e) => setOpts({ ...opts, mode: e.target.value as SecretGenMode })}
            >
              <option value="password">Password</option>
              <option value="passphrase">Passphrase (Words)</option>
              <option value="secret">API Secret Key</option>
              <option value="random">Random Alphanumeric</option>
              <option value="hex">Random Hex</option>
              <option value="base64">Random Base64Url</option>
              <option value="pin">Numeric PIN</option>
            </Select>
          </div>

          {opts.mode === "passphrase" ? (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="pw-words" className="text-[12px] font-semibold">Words</label>
                <Input
                  id="pw-words"
                  type="number"
                  min={2}
                  max={12}
                  value={String(opts.wordCount)}
                  onChange={(e) => setOpts({ ...opts, wordCount: Number(e.target.value) || 4 })}
                />
              </div>
              <div>
                <label htmlFor="pw-sep" className="text-[12px] font-semibold">Separator</label>
                <Input
                  id="pw-sep"
                  value={opts.separator}
                  onChange={(e) => setOpts({ ...opts, separator: e.target.value })}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="pw-len" className="text-[12px] font-semibold">Length</label>
                <Input
                  id="pw-len"
                  type="number"
                  min={4}
                  max={128}
                  value={String(opts.length)}
                  onChange={(e) => setOpts({ ...opts, length: Number(e.target.value) || 16 })}
                />
              </div>
              <div>
                <label htmlFor="pw-count" className="text-[12px] font-semibold">Count</label>
                <Input
                  id="pw-count"
                  type="number"
                  min={1}
                  max={50}
                  value={String(opts.count)}
                  onChange={(e) => setOpts({ ...opts, count: Number(e.target.value) || 5 })}
                />
              </div>
            </div>
          )}

          {opts.mode === "secret" ? (
            <div>
              <label htmlFor="pw-prefix" className="text-[12px] font-semibold">Key Prefix</label>
              <Input
                id="pw-prefix"
                monospace
                value={opts.prefix ?? ""}
                onChange={(e) => setOpts({ ...opts, prefix: e.target.value })}
              />
            </div>
          ) : null}

          {opts.mode === "password" || opts.mode === "random" || opts.mode === "secret" ? (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Checkbox checked={opts.uppercase} onCheckedChange={(v) => setOpts({ ...opts, uppercase: v })} label="A–Z" />
              <Checkbox checked={opts.lowercase} onCheckedChange={(v) => setOpts({ ...opts, lowercase: v })} label="a–z" />
              <Checkbox checked={opts.digits} onCheckedChange={(v) => setOpts({ ...opts, digits: v })} label="0–9" />
              <Checkbox checked={opts.symbols} onCheckedChange={(v) => setOpts({ ...opts, symbols: v })} label="Symbols" />
              <Checkbox checked={opts.excludeAmbiguous} onCheckedChange={(v) => setOpts({ ...opts, excludeAmbiguous: v })} label="No 0O1lI" />
            </div>
          ) : null}

          {opts.mode === "passphrase" ? (
            <Checkbox
              checked={opts.capitalizeWords}
              onCheckedChange={(v) => setOpts({ ...opts, capitalizeWords: v })}
              label="Capitalize words"
            />
          ) : null}
        </div>
      }
      onGenerate={() => refresh(opts)}
      generateLabel="Generate"
      outputTitle="Generated Secrets"
      outputBadge={`${generated.entropyBits} bits · ${strengthLabel}`}
      items={generated.items.map((val, idx) => ({ id: `${idx}`, value: val }))}
      copyAllValue={generated.items.join("\n")}
      downloadValue={generated.items.join("\n")}
      downloadFilename="secrets.txt"
      statusText={`CSPRNG · ~${generated.entropyBits} bits entropy`}
    />
  );
}
