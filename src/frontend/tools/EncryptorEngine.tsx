"use client";

import { useEffect, useState } from "react";
import { Dropzone, DualPaneLayout, Input, SegmentedControl } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { formatBytes } from "@backend/files/clipboard";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import {
  decryptBytesAesGcm,
  decryptTextAesGcm,
  encryptBytesAesGcm,
  encryptTextAesGcm,
} from "@backend/processors/encryptor";

export default function EncryptorEngine({ preset, initialFiles, initialText }: ToolEngineProps) {
  const [tab, setTab] = useState<"text" | "file">(() =>
    preset?.tab === "file" ? "file" : "text"
  );
  const [dir, setDir] = useState<"encrypt" | "decrypt">(() =>
    preset?.dir === "decrypt" ? "decrypt" : "encrypt"
  );
  const [passphrase, setPassphrase] = useState("getthisshitdone-passphrase");
  const [input, setInput] = useState<string>(() => initialText ?? "");
  const [output, setOutput] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const { url: fileDownloadUrl, setUrl: setFileDownloadUrl, clearUrl: clearFileDownloadUrl } = useObjectUrl();
  const [fileDownloadName, setFileDownloadName] = useState("");
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>("AES-256-GCM ready");

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) {
      setTab("file");
      setFile(f);
    }
  }, [initialFiles]);

  useEffect(() => {
    if (tab !== "text" || !input) {
      setOutput("");
      return;
    }
    let active = true;
    const fn = dir === "encrypt" ? encryptTextAesGcm : decryptTextAesGcm;
    void fn(input, passphrase).then((res) => {
      if (!active) return;
      if (res.ok) {
        setOutput(res.data);
        setError(null);
        setStatusNote(res.meta?.statusNote ?? null);
      } else {
        setOutput("");
        setError(res.error);
        setStatusNote(null);
      }
    });
    return () => {
      active = false;
    };
  }, [dir, input, passphrase, tab]);

  const processFile = async () => {
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    const res =
      dir === "encrypt"
        ? await encryptBytesAesGcm(buf, passphrase)
        : await decryptBytesAesGcm(buf, passphrase);

    if (!res.ok) {
      setError(res.error);
      setStatusNote(null);
      return;
    }
    setError(null);
    setStatusNote(res.meta?.statusNote ?? null);
    const copy = new Uint8Array(res.data.length);
    copy.set(res.data);
    const url = URL.createObjectURL(new Blob([copy]));
    const outName =
      dir === "encrypt"
        ? `${file.name}.gtsd.enc`
        : file.name.replace(/\.gtsd\.enc$/i, "") || "decrypted-file";
    setFileDownloadName(outName);
    setFileDownloadUrl(url);
  };

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={tab === "text" ? setInput : undefined}
      outputValue={output}
      inputLabel={tab === "file" ? "File Encryption" : dir === "encrypt" ? "Plaintext" : "Encrypted Payload (GTSD1:...)"}
      outputLabel={tab === "file" ? "Status" : dir === "encrypt" ? "Ciphertext (AES-256-GCM)" : "Decrypted Plaintext"}
      renderInput={
        tab === "file"
          ? () => (
              <div className="space-y-3 p-4">
                <Dropzone
                  onFiles={(files) => { setFile(files[0] ?? null); clearFileDownloadUrl(); }}
                  title={file ? `${file.name} (${formatBytes(file.size)})` : "Drop file to encrypt / decrypt"}
                  subtitle="Uses PBKDF2-SHA256 (250k rounds) + AES-256-GCM inside Web Crypto."
                  badges={["AES-256-GCM", "PBKDF2", "Zero Upload"]}
                />
                <div className="flex items-center gap-2">
                  <Button variant="primary" disabled={!file || !passphrase} onClick={() => void processFile()}>
                    {dir === "encrypt" ? "Encrypt File" : "Decrypt File"}
                  </Button>
                  {fileDownloadUrl ? (
                    <a
                      href={fileDownloadUrl}
                      download={fileDownloadName}
                      className="inline-flex h-9 items-center rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[13px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]"
                    >
                      Download {fileDownloadName}
                    </a>
                  ) : null}
                </div>
              </div>
            )
          : undefined
      }
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Target type"
            options={[{ value: "text", label: "Text" }, { value: "file", label: "File" }]}
            value={tab}
            onChange={setTab}
          />
          <SegmentedControl
            ariaLabel="Crypto operation"
            options={[{ value: "encrypt", label: "Encrypt" }, { value: "decrypt", label: "Decrypt" }]}
            value={dir}
            onChange={setDir}
          />
          <Input
            aria-label="Encryption passphrase"
            type="password"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            placeholder="Secret passphrase"
            className="h-8 w-44 text-[12px]"
          />
        </div>
      }
      onSample={tab === "text" ? () => setInput("Sensitive API Key: sk_live_demo_123456789") : undefined}
      onClear={() => { setInput(""); setOutput(""); setFile(null); clearFileDownloadUrl(); }}
      onSwap={
        tab === "text" && output
          ? () => {
              setInput(output);
              setDir((d) => (d === "encrypt" ? "decrypt" : "encrypt"));
            }
          : undefined
      }
      downloadFilename={dir === "encrypt" ? "cipher.txt" : "plain.txt"}
      error={error}
      statusText={statusNote}
    />
  );
}
