"use client";

import { useEffect, useState } from "react";
import { GeneratorBuilderLayout, Input, Select, Textarea } from "@frontend/workspace";
import type { ToolErrorDetail } from "@backend/catalog/types";
import { signJwtHmac, type JwtHmacAlg } from "@backend/processors/jwt";

const DEFAULT_PAYLOAD = JSON.stringify(
  {
    sub: "user_1042",
    name: "Ada Lovelace",
    role: "developer",
    iat: 1796750000,
    exp: 1796836400,
  },
  null,
  2
);

export default function JwtGeneratorEngine() {
  const [alg, setAlg] = useState<JwtHmacAlg>("HS256");
  const [secret, setSecret] = useState("getthisshitdone-signing-secret");
  const [payloadText, setPayloadText] = useState(DEFAULT_PAYLOAD);
  const [token, setToken] = useState("");
  const [error, setError] = useState<ToolErrorDetail | null>(null);

  const generate = async () => {
    let parsed: Record<string, unknown>;
    try {
      const raw = JSON.parse(payloadText);
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        throw new Error("Payload must be a JSON object.");
      }
      parsed = raw as Record<string, unknown>;
    } catch (err) {
      setToken("");
      setError({
        title: "Invalid JSON payload",
        reason: err instanceof Error ? err.message : "Could not parse payload JSON.",
        action: "Provide a JSON object like {\"sub\": \"123\"}.",
      });
      return;
    }

    const res = await signJwtHmac(parsed, secret, alg);
    if (res.ok) {
      setToken(res.data);
      setError(null);
    } else {
      setToken("");
      setError(res.error);
    }
  };

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const raw = JSON.parse(payloadText);
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
          if (active) {
            setToken("");
            setError({
              title: "Invalid JSON payload",
              reason: "JWT payload must be a JSON object.",
              action: "Fix JSON object syntax.",
            });
          }
          return;
        }
        const res = await signJwtHmac(raw as Record<string, unknown>, secret, alg);
        if (!active) return;
        if (res.ok) {
          setToken(res.data);
          setError(null);
        } else {
          setToken("");
          setError(res.error);
        }
      } catch (err) {
        if (active) {
          setToken("");
          setError({
            title: "Invalid JSON payload",
            reason: err instanceof Error ? err.message : "Parse error",
            action: "Fix payload JSON.",
          });
        }
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [alg, payloadText, secret]);

  return (
    <GeneratorBuilderLayout
      controlsTitle="JWT Signing Settings"
      controls={
        <div className="space-y-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="jwt-alg" className="text-[12px] font-semibold text-[var(--ink)]">
              Algorithm
            </label>
            <Select
              id="jwt-alg"
              value={alg}
              onChange={(e) => setAlg(e.target.value as JwtHmacAlg)}
            >
              <option value="HS256">HS256 (HMAC-SHA256)</option>
              <option value="HS384">HS384 (HMAC-SHA384)</option>
              <option value="HS512">HS512 (HMAC-SHA512)</option>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="jwt-secret" className="text-[12px] font-semibold text-[var(--ink)]">
              Signing Secret
            </label>
            <Input
              id="jwt-secret"
              monospace
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="jwt-payload" className="text-[12px] font-semibold text-[var(--ink)]">
              Payload JSON
            </label>
            <Textarea
              id="jwt-payload"
              monospace
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              className="min-h-[160px]"
            />
          </div>
        </div>
      }
      onGenerate={() => void generate()}
      generateLabel="Sign JWT"
      onSample={() => {
        setPayloadText(DEFAULT_PAYLOAD);
        setSecret("getthisshitdone-signing-secret");
      }}
      onClear={() => {
        setPayloadText("{}");
        setToken("");
      }}
      outputTitle="Signed JWT Token"
      outputBadge={alg}
      items={token ? [{ id: "jwt", label: `${alg} Compact Token`, value: token }] : []}
      copyAllValue={token}
      downloadValue={token}
      downloadFilename="token.jwt.txt"
      error={error}
      statusText={token ? `Signed locally (${alg})` : "Ready"}
    />
  );
}
