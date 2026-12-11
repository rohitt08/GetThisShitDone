"use client";

import { ArrowLeftRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Input, InspectorMetricGrid, InspectorValidatorLayout } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { contrastRatio, parseColorString } from "@backend/processors/color";

export default function ContrastCheckerEngine() {
  const [fg, setFg] = useState("#161513");
  const [bg, setBg] = useState("#FFD84D");

  const fgRes = useMemo(() => parseColorString(fg), [fg]);
  const bgRes = useMemo(() => parseColorString(bg), [bg]);

  const ratio = useMemo(() => {
    if (!fgRes.ok || !bgRes.ok) return null;
    return contrastRatio(fgRes.data, bgRes.data);
  }, [bgRes, fgRes]);

  const error = !fgRes.ok ? fgRes.error : !bgRes.ok ? bgRes.error : null;

  return (
    <InspectorValidatorLayout
      controls={
        <Button size="sm" variant="secondary" onClick={() => { setFg(bg); setBg(fg); }}>
          <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Swap Colors
        </Button>
      }
      inputSection={
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <input aria-label="Foreground color picker" type="color" value={fg.startsWith("#") && fg.length === 7 ? fg : "#161513"} onChange={(e) => setFg(e.target.value)} className="h-9 w-12 rounded border border-[var(--edge)]" />
            <Input aria-label="Foreground HEX" monospace value={fg} onChange={(e) => setFg(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <input aria-label="Background color picker" type="color" value={bg.startsWith("#") && bg.length === 7 ? bg : "#FFD84D"} onChange={(e) => setBg(e.target.value)} className="h-9 w-12 rounded border border-[var(--edge)]" />
            <Input aria-label="Background HEX" monospace value={bg} onChange={(e) => setBg(e.target.value)} />
          </div>
        </div>
      }
      validation={
        ratio !== null
          ? {
              valid: ratio >= 4.5,
              label: `Contrast Ratio ${ratio}:1`,
              detail: ratio >= 7 ? "Passes WCAG AAA" : ratio >= 4.5 ? "Passes WCAG AA Normal Text" : ratio >= 3 ? "Passes WCAG AA Large Text Only" : "Fails WCAG AA",
            }
          : undefined
      }
      error={error}
      statusText={ratio !== null ? `WCAG Ratio ${ratio}:1` : "Check contrast"}
    >
      {ratio !== null ? (
        <>
          <div
            className="rounded-[var(--r)] border border-[var(--edge)] p-6"
            style={{ backgroundColor: bg, color: fg }}
          >
            <p className="text-[22px] font-extrabold">Large Heading Sample (22px Bold)</p>
            <p className="mt-2 text-[15px] font-medium">
              Regular body text preview inside your chosen color pair. Readable contrast keeps interfaces effortless.
            </p>
          </div>
          <InspectorMetricGrid
            metrics={[
              { label: "Contrast Ratio", value: `${ratio}:1` },
              { label: "AA Normal (4.5:1)", value: ratio >= 4.5 ? "PASS" : "FAIL", tone: ratio >= 4.5 ? "success" : "error" },
              { label: "AAA Normal (7.0:1)", value: ratio >= 7 ? "PASS" : "FAIL", tone: ratio >= 7 ? "success" : "warning" },
              { label: "AA Large (3.0:1)", value: ratio >= 3 ? "PASS" : "FAIL", tone: ratio >= 3 ? "success" : "error" },
            ]}
          />
        </>
      ) : null}
    </InspectorValidatorLayout>
  );
}
