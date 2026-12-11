"use client";

import QRCode from "qrcode";
import { Download } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CopyButton, Input, Select, SegmentedControl, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { downloadText } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function QrGeneratorEngine({ preset, initialText }: ToolEngineProps) {
  const initKind = preset?.kind === "wifi" || preset?.kind === "vcard" ? preset.kind : "url";
  const [kind, setKind] = useState<"url" | "wifi" | "vcard">(initKind);
  const [textVal, setTextVal] = useState(() => initialText ?? "https://getthisshitdone.com");
  const [ssid, setSsid] = useState("GetThisShitDone-Guest");
  const [wifiPass, setWifiPass] = useState("local-password");
  const [wifiAuth, setWifiAuth] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [vcName, setVcName] = useState("Ada Lovelace");
  const [vcEmail, setVcEmail] = useState("ada@getthisshitdone.com");
  const [vcPhone, setVcPhone] = useState("+15551234567");
  const [fgColor, setFgColor] = useState("#111111");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [svgStr, setSvgStr] = useState("");
  const [pngUrl, setPngUrl] = useState("");

  const payload = useMemo(() => {
    if (kind === "wifi") return `WIFI:T:${wifiAuth};S:${ssid};P:${wifiPass};;`;
    if (kind === "vcard") {
      return `BEGIN:VCARD\nVERSION:3.0\nFN:${vcName}\nTEL:${vcPhone}\nEMAIL:${vcEmail}\nEND:VCARD`;
    }
    return textVal || " ";
  }, [kind, ssid, textVal, vcEmail, vcName, vcPhone, wifiAuth, wifiPass]);

  useEffect(() => {
    let active = true;
    void QRCode.toString(payload, { type: "svg", color: { dark: fgColor, light: bgColor }, margin: 2 }).then((svg) => {
      if (active) setSvgStr(svg);
    });
    void QRCode.toDataURL(payload, { width: 512, color: { dark: fgColor, light: bgColor }, margin: 2 }).then((url) => {
      if (active) setPngUrl(url);
    });
    return () => {
      active = false;
    };
  }, [bgColor, fgColor, payload]);

  useSyncToolStatus(`QR ready (${payload.length} chars)`, null, false);

  const downloadFile = (content: string, filename: string, isDataUrl = false) => {
    if (!isDataUrl) {
      downloadText(content, filename, "image/svg+xml;charset=utf-8");
      return;
    }
    const a = document.createElement("a");
    a.href = content;
    a.download = filename;
    a.click();
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="QR content type"
            options={[
              { value: "url", label: "URL / Text" },
              { value: "wifi", label: "Wi-Fi Network" },
              { value: "vcard", label: "vCard Contact" },
            ]}
            value={kind}
            onChange={setKind}
          />
          <input aria-label="QR Foreground Color" type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="h-8 w-9 rounded border border-[var(--edge)]" />
          <input aria-label="QR Background Color" type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 w-9 rounded border border-[var(--edge)]" />
        </div>
        <div className="flex items-center gap-1.5">
          {svgStr ? <CopyButton value={svgStr} label="Copy SVG" /> : null}
          {svgStr ? <Button size="sm" variant="secondary" onClick={() => downloadFile(svgStr, "qr.svg")}>Download SVG</Button> : null}
          {pngUrl ? (
            <Button size="sm" variant="primary" onClick={() => downloadFile(pngUrl, "qr.png", true)}>
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Download PNG
            </Button>
          ) : null}
        </div>
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card space-y-3 p-4 lg:col-span-6">
          {kind === "url" ? (
            <Textarea aria-label="QR text or URL" value={textVal} onChange={(e) => setTextVal(e.target.value)} placeholder="https://..." className="min-h-[140px]" />
          ) : kind === "wifi" ? (
            <div className="space-y-3">
              <div><label htmlFor="qr-ssid" className="text-[12px] font-semibold">Network SSID</label><Input id="qr-ssid" value={ssid} onChange={(e) => setSsid(e.target.value)} className="mt-1" /></div>
              <div><label htmlFor="qr-wifi-pass" className="text-[12px] font-semibold">Password</label><Input id="qr-wifi-pass" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} className="mt-1" /></div>
              <div>
                <label htmlFor="qr-wifi-auth" className="text-[12px] font-semibold">Encryption</label>
                <Select id="qr-wifi-auth" value={wifiAuth} onChange={(e) => setWifiAuth(e.target.value as "WPA" | "WEP" | "nopass")} className="mt-1">
                  <option value="WPA">WPA / WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None (Open)</option>
                </Select>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div><label htmlFor="qr-vc-name" className="text-[12px] font-semibold">Full Name</label><Input id="qr-vc-name" value={vcName} onChange={(e) => setVcName(e.target.value)} className="mt-1" /></div>
              <div><label htmlFor="qr-vc-phone" className="text-[12px] font-semibold">Phone</label><Input id="qr-vc-phone" value={vcPhone} onChange={(e) => setVcPhone(e.target.value)} className="mt-1" /></div>
              <div><label htmlFor="qr-vc-email" className="text-[12px] font-semibold">Email</label><Input id="qr-vc-email" value={vcEmail} onChange={(e) => setVcEmail(e.target.value)} className="mt-1" /></div>
            </div>
          )}
        </div>

        <WorkbenchPane title="Scannable QR Preview" className="lg:col-span-6">
          <div className="flex min-h-[260px] items-center justify-center bg-[var(--surface-2)] p-6">
            {pngUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={pngUrl} alt="Generated QR code" className="h-56 w-56 rounded border border-[var(--edge)]" />
            ) : null}
          </div>
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
