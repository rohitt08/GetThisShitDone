"use client";

import { useEffect, useState } from "react";
import { GeneratorBuilderLayout, Input, Select } from "@frontend/workspace";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import {
  generateCryptoKeyPair,
  type GeneratedKeyPair,
  type KeyAlgorithm,
} from "@backend/processors/key-generator";

function resolveInitialAlg(preset?: Record<string, string | number | boolean>): KeyAlgorithm {
  const a = preset?.alg;
  if (a === "rsa-3072" || a === "rsa-4096" || a === "ecdsa-p256" || a === "ed25519") return a;
  return "rsa-2048";
}

export default function KeyGeneratorEngine({ preset }: ToolEngineProps) {
  const [alg, setAlg] = useState<KeyAlgorithm>(() => resolveInitialAlg(preset));
  const [comment, setComment] = useState("dev@getthisshitdone.com");
  const [keys, setKeys] = useState<GeneratedKeyPair | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolErrorDetail | null>(null);

  const generate = async (selectedAlg = alg, keyComment = comment) => {
    setBusy(true);
    const res = await generateCryptoKeyPair(selectedAlg, keyComment);
    setBusy(false);
    if (res.ok) {
      setKeys(res.data);
      setError(null);
    } else {
      setKeys(null);
      setError(res.error);
    }
  };

  useEffect(() => {
    let active = true;
    void generateCryptoKeyPair(alg, comment).then((res) => {
      if (!active) return;
      if (res.ok) {
        setKeys(res.data);
        setError(null);
      } else {
        setError(res.error);
      }
    });
    return () => {
      active = false;
    };
  }, [alg, comment]);

  const items = keys
    ? [
        { id: "fp", label: "SHA-256 Fingerprint", value: keys.fingerprintSha256 },
        ...(keys.sshPublicKey ? [{ id: "ssh", label: "SSH Public Key", value: keys.sshPublicKey }] : []),
        { id: "pub", label: "Public Key (SPKI PEM)", value: keys.publicPem },
        { id: "priv", label: "Private Key (PKCS#8 PEM)", value: keys.privatePem },
        { id: "jwk", label: "Public JWK", value: keys.jwkPublic },
      ]
    : [];

  return (
    <GeneratorBuilderLayout
      controlsTitle="Key Pair Parameters"
      controls={
        <div className="space-y-3">
          <div>
            <label htmlFor="key-alg" className="text-[12px] font-semibold">Algorithm</label>
            <Select
              id="key-alg"
              value={alg}
              onChange={(e) => setAlg(e.target.value as KeyAlgorithm)}
            >
              <option value="ed25519">Ed25519 (SSH / Signing)</option>
              <option value="ecdsa-p256">ECDSA P-256 (NIST)</option>
              <option value="rsa-2048">RSA 2048-bit</option>
              <option value="rsa-3072">RSA 3072-bit</option>
              <option value="rsa-4096">RSA 4096-bit</option>
            </Select>
          </div>
          <div>
            <label htmlFor="key-comment" className="text-[12px] font-semibold">SSH Key Comment</label>
            <Input
              id="key-comment"
              monospace
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
        </div>
      }
      onGenerate={() => void generate()}
      generateLabel={busy ? "Generating…" : "Generate Key Pair"}
      generateDisabled={busy}
      generating={busy}
      outputTitle="Generated Keys"
      outputBadge={keys?.algorithmLabel}
      items={items}
      copyAllValue={keys ? `${keys.publicPem}\n\n${keys.privatePem}` : ""}
      downloadValue={keys ? `${keys.publicPem}\n\n${keys.privatePem}` : ""}
      downloadFilename={`getthisshitdone-${alg}-keypair.pem`}
      error={error}
      statusText={keys ? `${keys.algorithmLabel} · Web Crypto CSPRNG` : "Generating…"}
    />
  );
}
