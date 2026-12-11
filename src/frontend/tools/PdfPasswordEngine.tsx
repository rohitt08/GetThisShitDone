"use client";

import { useState } from "react";
import { Download, Eye, EyeOff, FilePlus2, Lock, Unlock } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Checkbox, Dropzone, Input, SegmentedControl, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import type { ToolEngineProps } from "@backend/catalog/types";
import { bytesToObjectUrl, canvasToBytes, createSamplePdfBytes, encryptPdfRc4128, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

type SecurityMode = "protect" | "unlock" | "change" | "restrict";

export default function PdfPasswordEngine({ preset }: ToolEngineProps) {
  const initialMode = (typeof preset?.mode === "string" ? preset.mode : "protect") as SecurityMode;
  const [mode, setMode] = useState<SecurityMode>(initialMode);
  const [password, setPassword] = useState("getthisshitdone2026");
  const [newPassword, setNewPassword] = useState("newpass2026");
  const [showPass, setShowPass] = useState(false);
  const [allowPrint, setAllowPrint] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
  const [allowModify, setAllowModify] = useState(false);
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const { url: outUrl, setUrl: setOutUrl, clearUrl } = useObjectUrl();
  const [outSize, setOutSize] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const rebuildUnlockedBytes = async (bytes: Uint8Array, pass: string): Promise<Uint8Array<ArrayBuffer>> => {
    const jsDoc = await openPdfJsDoc(bytes, pass || undefined);
    const outDoc = await PDFDocument.create();
    try {
      for (let p = 1; p <= jsDoc.numPages; p += 1) {
        const { canvas } = await renderPdfPageToCanvas(jsDoc, p, 2);
        const jpg = await canvasToBytes(canvas, "image/jpeg", 0.94);
        const img = await outDoc.embedJpg(jpg);
        const w = canvas.width / 2;
        const h = canvas.height / 2;
        outDoc.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
      }
    } finally {
      await jsDoc.destroy();
    }
    const saved = await outDoc.save();
    const copy = new Uint8Array(new ArrayBuffer(saved.byteLength));
    copy.set(saved);
    return copy;
  };

  const assertUnencryptedForProtect = async (bytes: Uint8Array) => {
    const probe = await PDFDocument.load(bytes, { ignoreEncryption: true });
    if (probe.isEncrypted) {
      throw new Error("Input PDF is already encrypted. Unlock it first before applying new encryption.");
    }
  };

  const processPdf = async (bytes = srcBytes, name = fileName) => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    setFileName(name);
    try {
      let resultBytes: Uint8Array<ArrayBuffer>;
      if (mode === "protect") {
        if (!password) {
          setError({ title: "Password required", reason: "Enter an open password to encrypt this PDF.", action: "Provide a password." });
          setBusy(false);
          return;
        }
        await assertUnencryptedForProtect(bytes);
        resultBytes = await encryptPdfRc4128(bytes, { userPassword: password, ownerPassword: `${password}-owner`, allowPrint, allowCopy, allowModify });
      } else if (mode === "restrict") {
        await assertUnencryptedForProtect(bytes);
        resultBytes = await encryptPdfRc4128(bytes, { userPassword: "", ownerPassword: password || "getthisshitdone-restrict", allowPrint, allowCopy, allowModify });
      } else if (mode === "unlock") {
        resultBytes = await rebuildUnlockedBytes(bytes, password);
      } else {
        if (!newPassword) {
          setError({ title: "New password missing", reason: "Enter the replacement password.", action: "Type a new password." });
          setBusy(false);
          return;
        }
        const unlocked = await rebuildUnlockedBytes(bytes, password);
        resultBytes = await encryptPdfRc4128(unlocked, { userPassword: newPassword, ownerPassword: `${newPassword}-owner`, allowPrint, allowCopy, allowModify });
      }

      setOutSize(resultBytes.byteLength);
      setOutUrl(bytesToObjectUrl(resultBytes, "application/pdf"));
    } catch (err) {
      setError({ title: "Security operation failed", reason: err instanceof Error ? err.message : "Wrong password or unsupported PDF cipher.", action: "Check the password and try again." });
    } finally {
      setBusy(false);
    }
  };

  const handleSample = async () => {
    const plain = await createSamplePdfBytes("Protected Financial Statement", 2);
    const sampleBytes = mode === "unlock" || mode === "change"
      ? await encryptPdfRc4128(plain, { userPassword: password || "getthisshitdone2026", allowPrint: true, allowCopy: true })
      : plain;
    setSrcBytes(sampleBytes);
    await processPdf(sampleBytes, mode === "unlock" || mode === "change" ? "locked-sample.pdf" : "plain-sample.pdf");
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={outUrl ? `Ready (${formatBytes(outSize)})` : `Mode: ${mode}`}>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="PDF Security mode"
            value={mode}
            onChange={(m) => { setMode(m); clearUrl(); }}
            options={[
              { value: "protect", label: "Encrypt" },
              { value: "unlock", label: "Unlock" },
              { value: "change", label: "Change Pass" },
              { value: "restrict", label: "Permissions" },
            ]}
          />
          <Button size="sm" variant="secondary" onClick={() => void handleSample()} disabled={busy}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample PDF</Button>
          {srcBytes ? (
            <Button size="sm" variant="primary" onClick={() => void processPdf()} disabled={busy}>
              {mode === "unlock" ? <Unlock className="h-3.5 w-3.5" aria-hidden="true" /> : <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
              {busy ? "Working..." : mode === "unlock" ? "Unlock PDF" : "Apply Security"}
            </Button>
          ) : null}
        </div>
        {outUrl ? (
          <a href={outUrl} download={`${mode}-${fileName || "secured.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download PDF
          </a>
        ) : null}
      </ToolActionBar>

      <div className="card flex flex-wrap items-center gap-4 p-4">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-semibold">{mode === "change" ? "Current Password:" : mode === "restrict" ? "Owner Password:" : "Password:"}</span>
          <Input aria-label="Primary PDF password" type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="h-8 w-44 font-mono text-[12px]" />
          <Button size="icon" variant="ghost" aria-label={showPass ? "Hide passwords" : "Show passwords"} onClick={() => setShowPass((v) => !v)}>
            {showPass ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
          </Button>
        </div>
        {mode === "change" ? (
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-semibold">New Password:</span>
            <Input aria-label="New PDF password" type={showPass ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="h-8 w-44 font-mono text-[12px]" />
          </div>
        ) : null}
        {mode !== "unlock" ? (
          <div className="flex flex-wrap items-center gap-4">
            <Checkbox checked={allowPrint} onCheckedChange={setAllowPrint} label="Allow Printing" />
            <Checkbox checked={allowCopy} onCheckedChange={setAllowCopy} label="Allow Text Copy" />
            <Checkbox checked={allowModify} onCheckedChange={setAllowModify} label="Allow Edits" />
          </div>
        ) : null}
      </div>

      {mode === "unlock" || mode === "change" ? (
        <p className="rounded-[var(--r)] border border-[var(--edge)] bg-[var(--warning-soft)] px-3.5 py-2 text-[12px] font-medium text-[var(--ink)]">
          Note: Browser-local decryption renders pages via PDF.js into flattened images, which removes selectable text and links.
        </p>
      ) : null}

      <ToolErrorBanner error={error} />
      <Dropzone
        onFiles={async (f) => {
          if (f[0]) {
            const b = new Uint8Array(await f[0].arrayBuffer());
            setSrcBytes(b);
            await processPdf(b, f[0].name);
          }
        }}
        accept="application/pdf,.pdf"
        title={fileName || "Drop a PDF to encrypt with RC4-128, set owner restrictions, change password, or unlock locally"}
        badges={["RC4-128 Standard", "Zero Server Uploads"]}
      />
    </ToolPage>
  );
}
