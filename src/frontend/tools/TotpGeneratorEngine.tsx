"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { GeneratorBuilderLayout, Input, Select } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import type { ToolErrorDetail } from "@backend/catalog/types";
import {
  generateRandomBase32Secret,
  generateTotpCode,
  type TotpOutput,
} from "@backend/processors/totp";

export default function TotpGeneratorEngine() {
  const [secret, setSecret] = useState("JBSWY3DPEHPK3PXP");
  const [issuer, setIssuer] = useState("GetThisShitDone");
  const [account, setAccount] = useState("dev@getthisshitdone.com");
  const [digits, setDigits] = useState<6 | 7 | 8>(6);
  const [period, setPeriod] = useState(30);
  const [alg, setAlg] = useState<"SHA-1" | "SHA-256" | "SHA-512">("SHA-1");
  const [tick, setTick] = useState(() => Date.now());
  const [totp, setTotp] = useState<TotpOutput | null>(null);
  const [qrSvg, setQrSvg] = useState("");
  const [error, setError] = useState<ToolErrorDetail | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const update = async () => {
      const res = await generateTotpCode(
        { secret, digits, period, algorithm: alg, timestampMs: tick },
        issuer,
        account
      );
      if (!active) return;
      if (res.ok) {
        setTotp(res.data);
        setError(null);
        const svg = await QRCode.toString(res.data.otpauthUri, { type: "svg", margin: 1 });
        if (active) setQrSvg(svg);
      } else {
        setTotp(null);
        setQrSvg("");
        setError(res.error);
      }
    };
    void update();
    return () => {
      active = false;
    };
  }, [account, alg, digits, issuer, period, secret, tick]);

  return (
    <GeneratorBuilderLayout
      controlsTitle="Authenticator (TOTP) Config"
      controls={
        <div className="space-y-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="totp-secret" className="text-[12px] font-semibold">Base32 Secret</label>
            <div className="flex gap-2">
              <Input
                id="totp-secret"
                monospace
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
              />
              <Button size="sm" variant="secondary" onClick={() => setSecret(generateRandomBase32Secret())}>
                New
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="totp-issuer" className="text-[12px] font-semibold">Issuer</label>
              <Input id="totp-issuer" value={issuer} onChange={(e) => setIssuer(e.target.value)} />
            </div>
            <div>
              <label htmlFor="totp-account" className="text-[12px] font-semibold">Account</label>
              <Input id="totp-account" value={account} onChange={(e) => setAccount(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="totp-digits" className="text-[12px] font-semibold">Digits</label>
              <Select
                id="totp-digits"
                value={String(digits)}
                onChange={(e) => setDigits((Number(e.target.value) as 6 | 7 | 8) || 6)}
              >
                <option value="6">6 digits</option>
                <option value="7">7 digits</option>
                <option value="8">8 digits</option>
              </Select>
            </div>
            <div>
              <label htmlFor="totp-period" className="text-[12px] font-semibold">Period (s)</label>
              <Input
                id="totp-period"
                type="number"
                min={5}
                max={300}
                value={String(period)}
                onChange={(e) => setPeriod(Math.max(5, Number(e.target.value) || 30))}
              />
            </div>
            <div>
              <label htmlFor="totp-alg" className="text-[12px] font-semibold">Hash</label>
              <Select
                id="totp-alg"
                value={alg}
                onChange={(e) => setAlg(e.target.value as "SHA-1" | "SHA-256" | "SHA-512")}
              >
                <option value="SHA-1">SHA-1</option>
                <option value="SHA-256">SHA-256</option>
                <option value="SHA-512">SHA-512</option>
              </Select>
            </div>
          </div>
        </div>
      }
      onGenerate={() => setSecret(generateRandomBase32Secret())}
      generateLabel="Rotate Secret"
      onSample={() => {
        setSecret("JBSWY3DPEHPK3PXP");
        setIssuer("GetThisShitDone");
        setAccount("dev@getthisshitdone.com");
      }}
      outputTitle="Live One-Time Code"
      outputBadge={totp ? `Expires in ${totp.remainingSeconds}s` : undefined}
      items={
        totp
          ? [
              { id: "code", label: "Current Code", value: totp.code, meta: `${totp.remainingSeconds}s` },
              { id: "uri", label: "otpauth:// URI", value: totp.otpauthUri },
            ]
          : []
      }
      copyAllValue={totp?.code ?? ""}
      error={error}
      statusText={totp ? `${totp.code} · ${totp.remainingSeconds}s left` : "Ready"}
      belowFold={
        qrSvg ? (
          <div className="card mt-4 flex flex-col items-center gap-2 p-4">
            <p className="label">Scan QR Code in Authenticator</p>
            <div className="rounded-[var(--r)] border border-[var(--edge)] bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`data:image/svg+xml;utf8,${encodeURIComponent(qrSvg)}`}
                alt="TOTP provisioning QR code"
                className="h-36 w-36"
              />
            </div>
          </div>
        ) : null
      }
    />
  );
}
