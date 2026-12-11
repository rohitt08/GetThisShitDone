"use client";

import { useState } from "react";
import { Dropzone, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";

export default function ImageCompareEngine() {
  const left = useLoadedImage();
  const right = useLoadedImage();
  const [splitPct, setSplitPct] = useState(50);

  useSyncToolStatus(
    left.image && right.image ? `Comparing ${left.image.file.name} vs ${right.image.file.name}` : "Drop two images",
    null,
    false
  );

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="w-56"><Slider label={`Slider Split (${splitPct}%)`} value={splitPct} min={0} max={100} onChange={setSplitPct} /></div>
        <Button size="sm" variant="secondary" onClick={async () => {
          await left.loadFiles([await createSamplePngFile("before.png", 640, 360)]);
          await right.loadFiles([await createSamplePngFile("after.png", 640, 360)]);
        }}>
          Load Sample Pair
        </Button>
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Dropzone onFiles={left.loadFiles} accept="image/*" title={left.image ? `Before: ${left.image.file.name}` : "Drop Before Image"} />
        <Dropzone onFiles={right.loadFiles} accept="image/*" title={right.image ? `After: ${right.image.file.name}` : "Drop After Image"} />
      </div>

      {left.image && right.image ? (
        <WorkbenchPane title="Interactive Comparison">
          <div className="relative mx-auto flex max-h-[460px] w-full max-w-3xl select-none items-center justify-center overflow-hidden bg-[var(--surface-2)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={right.image.url} alt="After" className="block max-h-[460px] w-full object-contain" />
            <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={left.image.url} alt="Before" className="block max-h-[460px] w-full object-contain" />
            </div>
            <div className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[var(--ink)]" style={{ left: `${splitPct}%` }} />
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
