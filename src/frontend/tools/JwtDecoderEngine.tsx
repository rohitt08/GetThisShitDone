"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Input,
  InspectorMetricGrid,
  InspectorSection,
  InspectorValidatorLayout,
  Textarea,
} from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { decodeJwt, signJwtHmac, verifyJwtHmac } from "@backend/processors/jwt";

export default function JwtDecoderEngine({ initialText }: ToolEngineProps) {
  const [token, setToken] = useState<string>(() => initialText ?? "");
  const [secret, setSecret] = useState("getthisshitdone-local-secret");
  const [verifyState, setVerifyState] = useState<{ valid: boolean; reason: string } | null>(null);

  const decoded = useMemo(() => (token.trim() ? decodeJwt(token) : null), [token]);

  useEffect(() => {
    let active = true;
    if (!token.trim() || !secret.trim()) {
      return () => {
        active = false;
      };
    }
    void verifyJwtHmac(token, secret).then((res) => {
      if (active) setVerifyState(res);
    });
    return () => {
      active = false;
    };
  }, [secret, token]);

  const handleSample = async () => {
    const signed = await signJwtHmac(
      {
        sub: "user_42",
        name: "Ada Lovelace",
        role: "admin",
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      "getthisshitdone-local-secret",
      "HS256"
    );
    if (signed.ok) {
      setSecret("getthisshitdone-local-secret");
      setToken(signed.data);
    }
  };

  return (
    <InspectorValidatorLayout
      inputSection={
        <div className="space-y-3">
          <Textarea
            aria-label="Encoded JWT"
            monospace
            value={token}
            onChange={(e) => {
              setToken(e.target.value);
              setVerifyState(null);
            }}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            className="min-h-[100px]"
          />
          <Input
            aria-label="HMAC Secret (optional for signature verification)"
            monospace
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="HMAC-SHA secret key..."
          />
        </div>
      }
      onSample={() => void handleSample()}
      onClear={() => {
        setToken("");
        setVerifyState(null);
      }}
      validation={
        decoded?.ok
          ? verifyState && secret.trim()
            ? {
                valid: verifyState.valid,
                label: verifyState.valid ? "Signature Verified" : "Verification Failed",
                detail: verifyState.reason,
              }
            : {
                valid: true,
                label: "Valid JWT Format",
                detail: `Algorithm: ${decoded.data.algorithm}`,
              }
          : undefined
      }
      metrics={
        decoded?.ok
          ? [
              { label: "Algorithm", value: decoded.data.algorithm, monospace: true },
              {
                label: "Expiration",
                value: decoded.data.isExpired === true ? "EXPIRED" : decoded.data.isExpired === false ? "Valid" : "None",
                tone: decoded.data.isExpired === true ? "error" : "success",
              },
              { label: "Issued At", value: decoded.data.issuedAt ?? "—", monospace: true },
              { label: "Expires At", value: decoded.data.expiresAt ?? "—", monospace: true },
            ]
          : undefined
      }
      copyValue={
        decoded?.ok
          ? JSON.stringify({ header: decoded.data.header, payload: decoded.data.payload }, null, 2)
          : ""
      }
      error={decoded && !decoded.ok ? decoded.error : null}
      statusText={decoded?.ok ? decoded.meta?.statusNote ?? null : "Ready"}
    >
      {decoded?.ok ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <InspectorSection
            title="Header"
            badge={decoded.data.algorithm}
            copyValue={JSON.stringify(decoded.data.header, null, 2)}
          >
            <pre className="overflow-x-auto font-mono text-[12.5px] text-[var(--ink)]">
              {JSON.stringify(decoded.data.header, null, 2)}
            </pre>
          </InspectorSection>
          <InspectorSection
            title="Payload Claims"
            copyValue={JSON.stringify(decoded.data.payload, null, 2)}
          >
            <pre className="overflow-x-auto font-mono text-[12.5px] text-[var(--ink)]">
              {JSON.stringify(decoded.data.payload, null, 2)}
            </pre>
          </InspectorSection>
          <InspectorMetricGrid
            className="lg:col-span-2"
            metrics={[{ label: "Signature (Base64Url)", value: decoded.data.signature, monospace: true, copyValue: decoded.data.signature }]}
          />
        </div>
      ) : null}
    </InspectorValidatorLayout>
  );
}
