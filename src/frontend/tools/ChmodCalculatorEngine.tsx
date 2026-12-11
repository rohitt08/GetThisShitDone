"use client";

import { useMemo, useState } from "react";
import {
  Checkbox,
  Input,
  InspectorMetricGrid,
  InspectorSection,
  InspectorValidatorLayout,
} from "@frontend/workspace";
import { chmodToStrings, parseOctalChmod, type ChmodState } from "@backend/processors/chmod";

const INITIAL: ChmodState = {
  owner: { r: true, w: true, x: true },
  group: { r: true, w: false, x: true },
  public: { r: true, w: false, x: true },
  special: { setuid: false, setgid: false, sticky: false },
};

export default function ChmodCalculatorEngine() {
  const [state, setState] = useState<ChmodState>(INITIAL);
  const [octalText, setOctalText] = useState("755");

  const strings = useMemo(() => chmodToStrings(state), [state]);

  const updateState = (next: ChmodState) => {
    setState(next);
    setOctalText(chmodToStrings(next).octal4);
  };

  const handleOctalInput = (val: string) => {
    setOctalText(val);
    const parsed = parseOctalChmod(val);
    if (parsed) setState(parsed);
  };

  return (
    <InspectorValidatorLayout
      inputSection={
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-40">
            <Input
              aria-label="Octal permission code"
              monospace
              value={octalText}
              onChange={(e) => handleOctalInput(e.target.value)}
              placeholder="755"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Checkbox
              checked={state.special.setuid}
              onCheckedChange={(v) => updateState({ ...state, special: { ...state.special, setuid: v } })}
              label="Setuid (4)"
            />
            <Checkbox
              checked={state.special.setgid}
              onCheckedChange={(v) => updateState({ ...state, special: { ...state.special, setgid: v } })}
              label="Setgid (2)"
            />
            <Checkbox
              checked={state.special.sticky}
              onCheckedChange={(v) => updateState({ ...state, special: { ...state.special, sticky: v } })}
              label="Sticky (1)"
            />
          </div>
        </div>
      }
      onSample={() => updateState(INITIAL)}
      statusText={`chmod ${strings.octal4} · ${strings.symbolic}`}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {(["owner", "group", "public"] as const).map((role) => (
          <InspectorSection key={role} title={role[0]!.toUpperCase() + role.slice(1)}>
            <div className="space-y-2">
              <Checkbox
                checked={state[role].r}
                onCheckedChange={(v) => updateState({ ...state, [role]: { ...state[role], r: v } })}
                label="Read (4)"
              />
              <Checkbox
                checked={state[role].w}
                onCheckedChange={(v) => updateState({ ...state, [role]: { ...state[role], w: v } })}
                label="Write (2)"
              />
              <Checkbox
                checked={state[role].x}
                onCheckedChange={(v) => updateState({ ...state, [role]: { ...state[role], x: v } })}
                label="Execute (1)"
              />
            </div>
          </InspectorSection>
        ))}
      </div>

      <InspectorMetricGrid
        metrics={[
          { label: "Octal", value: strings.octal4, copyValue: strings.octal4 },
          { label: "Symbolic", value: strings.symbolic, copyValue: strings.symbolic },
          { label: "Shell Command", value: strings.command, copyValue: strings.command },
        ]}
      />
    </InspectorValidatorLayout>
  );
}
