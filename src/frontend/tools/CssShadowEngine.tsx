"use client";

import { useMemo, useState } from "react";
import { Checkbox, CopyButton, SegmentedControl, Slider, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function CssShadowEngine({ preset }: ToolEngineProps) {
  const [tab, setTab] = useState<"shadow" | "radius">(() =>
    preset?.tab === "radius" ? "radius" : "shadow"
  );
  const [offsetX, setOffsetX] = useState(6);
  const [offsetY, setOffsetY] = useState(6);
  const [blur, setBlur] = useState(0);
  const [spread, setSpread] = useState(0);
  const [inset, setInset] = useState(false);
  const [shadowColor, setShadowColor] = useState("#161513");

  const [tl, setTl] = useState(16);
  const [tr, setTr] = useState(16);
  const [br, setBr] = useState(16);
  const [bl, setBl] = useState(16);

  const boxShadowVal = useMemo(
    () => `${inset ? "inset " : ""}${offsetX}px ${offsetY}px ${blur}px ${spread}px ${shadowColor}`,
    [blur, inset, offsetX, offsetY, shadowColor, spread]
  );
  const radiusVal = useMemo(() => `${tl}px ${tr}px ${br}px ${bl}px`, [bl, br, tl, tr]);

  const cssOut = useMemo(
    () =>
      tab === "shadow"
        ? `box-shadow: ${boxShadowVal};`
        : `border-radius: ${radiusVal};`,
    [boxShadowVal, radiusVal, tab]
  );

  useSyncToolStatus(cssOut, null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <SegmentedControl
          ariaLabel="Box style mode"
          options={[{ value: "shadow", label: "Box Shadow" }, { value: "radius", label: "Border Radius" }]}
          value={tab}
          onChange={setTab}
        />
        <CopyButton value={cssOut} label="Copy CSS" />
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card space-y-3 p-4 lg:col-span-5">
          {tab === "shadow" ? (
            <>
              <Slider label="Horizontal Offset X" value={offsetX} min={-40} max={40} onChange={setOffsetX} />
              <Slider label="Vertical Offset Y" value={offsetY} min={-40} max={40} onChange={setOffsetY} />
              <Slider label="Blur Radius" value={blur} min={0} max={64} onChange={setBlur} />
              <Slider label="Spread" value={spread} min={-20} max={40} onChange={setSpread} />
              <div className="flex items-center justify-between pt-1">
                <Checkbox checked={inset} onCheckedChange={setInset} label="Inset shadow" />
                <input aria-label="Shadow color" type="color" value={shadowColor} onChange={(e) => setShadowColor(e.target.value)} className="h-8 w-10 rounded border border-[var(--edge)]" />
              </div>
            </>
          ) : (
            <>
              <Slider label="Top Left (px)" value={tl} min={0} max={120} onChange={setTl} />
              <Slider label="Top Right (px)" value={tr} min={0} max={120} onChange={setTr} />
              <Slider label="Bottom Right (px)" value={br} min={0} max={120} onChange={setBr} />
              <Slider label="Bottom Left (px)" value={bl} min={0} max={120} onChange={setBl} />
            </>
          )}
          <Textarea aria-label="CSS rule" readOnly monospace value={cssOut} className="min-h-[80px]" />
        </div>

        <WorkbenchPane title="Box Preview" className="lg:col-span-7">
          <div className="flex min-h-[300px] items-center justify-center bg-[var(--surface-2)] p-8">
            <div
              className="flex h-44 w-56 items-center justify-center border-2 border-[var(--edge-strong)] bg-[var(--surface)] font-bold text-[var(--ink)]"
              style={{ boxShadow: boxShadowVal, borderRadius: radiusVal }}
            >
              GetThisShitDone Box
            </div>
          </div>
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
