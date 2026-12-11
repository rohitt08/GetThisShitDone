"use client";

import { useSyncExternalStore } from "react";
import { InspectorMetricGrid, ToolPage, useSyncToolStatus } from "@frontend/workspace";

const subscribe = (cb: () => void) => {
  window.addEventListener("resize", cb);
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("resize", cb);
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

function getSnapshotString() {
  return JSON.stringify({
    vw: window.innerWidth,
    vh: window.innerHeight,
    sw: window.screen.width,
    sh: window.screen.height,
    dpr: window.devicePixelRatio,
    lang: navigator.language,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    cores: navigator.hardwareConcurrency ?? "N/A",
    online: navigator.onLine,
    cookies: navigator.cookieEnabled,
    touch: navigator.maxTouchPoints ?? 0,
    ua: navigator.userAgent,
  });
}

const SERVER_SNAPSHOT = JSON.stringify({
  vw: 0, vh: 0, sw: 0, sh: 0, dpr: 1, lang: "en-US", tz: "UTC", cores: "N/A", online: true, cookies: true, touch: 0, ua: "",
});

export default function BrowserInfoEngine() {
  const snapRaw = useSyncExternalStore(subscribe, getSnapshotString, () => SERVER_SNAPSHOT);
  const info = JSON.parse(snapRaw) as {
    vw: number; vh: number; sw: number; sh: number; dpr: number; lang: string; tz: string;
    cores: number | string; online: boolean; cookies: boolean; touch: number; ua: string;
  };

  useSyncToolStatus(`Viewport ${info.vw}×${info.vh} · DPR ${info.dpr}`, null, false);

  return (
    <ToolPage wide>
      <InspectorMetricGrid
        metrics={[
          { label: "Viewport Size", value: `${info.vw} × ${info.vh} px` },
          { label: "Screen Resolution", value: `${info.sw} × ${info.sh} px` },
          { label: "Device Pixel Ratio", value: `${info.dpr}x` },
          { label: "Timezone", value: info.tz, copyValue: info.tz },
          { label: "Preferred Language", value: info.lang, copyValue: info.lang },
          { label: "Logical CPU Cores", value: String(info.cores) },
          { label: "Max Touch Points", value: String(info.touch) },
          { label: "Connection State", value: info.online ? "Online" : "Offline", tone: info.online ? "success" : "warning" },
          { label: "User Agent", value: info.ua || "Unavailable", copyValue: info.ua },
        ]}
      />
    </ToolPage>
  );
}
