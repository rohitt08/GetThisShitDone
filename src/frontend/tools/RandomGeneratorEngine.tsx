"use client";

import { useState } from "react";
import { GeneratorBuilderLayout, Input, Select, Textarea } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";

type RandomMode = "number" | "color" | "name" | "picker" | "dice";

const FIRST = ["Ada", "Grace", "Alan", "Margaret", "Linus", "Katherine", "Tim", "Radia", "Ken", "Barbara"];
const LAST = ["Lovelace", "Hopper", "Turing", "Hamilton", "Torvalds", "Johnson", "Lee", "Perlman", "Thompson", "Liskov"];

function randInt(min: number, max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return min + (arr[0]! % Math.max(1, max - min + 1));
}

export default function RandomGeneratorEngine({ preset }: ToolEngineProps) {
  const initMode: RandomMode =
    typeof preset?.mode === "string" ? (preset.mode as RandomMode) : "number";

  const [mode, setMode] = useState<RandomMode>(initMode);
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(5);
  const [diceSides, setDiceSides] = useState(6);
  const [pickerList, setPickerList] = useState("Pizza\nSushi\nTacos\nRamen\nSalad");
  const [items, setItems] = useState<string[]>(() => ["42", "17", "88", "5", "63"]);

  const generate = (m = mode) => {
    const c = Math.max(1, Math.min(30, count));
    if (m === "number") {
      setItems(Array.from({ length: c }, () => String(randInt(min, Math.max(min, max)))));
    } else if (m === "color") {
      setItems(
        Array.from({ length: c }, () => {
          const hex = ((randInt(0, 0xffffff)) >>> 0).toString(16).padStart(6, "0").toUpperCase();
          return `#${hex}`;
        })
      );
    } else if (m === "name") {
      setItems(
        Array.from({ length: c }, () => `${FIRST[randInt(0, FIRST.length - 1)]} ${LAST[randInt(0, LAST.length - 1)]}`)
      );
    } else if (m === "dice") {
      const rolls = Array.from({ length: c }, () => randInt(1, Math.max(2, diceSides)));
      const sum = rolls.reduce((a, b) => a + b, 0);
      setItems([`Rolls: ${rolls.join(", ")} (Sum: ${sum})`]);
    } else {
      const choices = pickerList.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      if (choices.length === 0) setItems(["(Add choices first)"]);
      else setItems([choices[randInt(0, choices.length - 1)]!]);
    }
  };

  return (
    <GeneratorBuilderLayout
      controlsTitle="Randomizer Settings"
      controls={
        <div className="space-y-3">
          <div>
            <label htmlFor="rand-mode" className="text-[12px] font-semibold">Mode</label>
            <Select
              id="rand-mode"
              value={mode}
              onChange={(e) => {
                const nm = e.target.value as RandomMode;
                setMode(nm);
                generate(nm);
              }}
            >
              <option value="number">Random Numbers</option>
              <option value="color">Random HEX Colors</option>
              <option value="name">Random Names</option>
              <option value="picker">Random List Picker</option>
              <option value="dice">Dice Roller (dN)</option>
            </Select>
          </div>
          {mode === "number" ? (
            <div className="grid grid-cols-2 gap-2">
              <div><label htmlFor="rand-min" className="text-[12px] font-semibold">Min</label><Input id="rand-min" type="number" value={String(min)} onChange={(e) => setMin(Number(e.target.value) || 0)} className="mt-1" /></div>
              <div><label htmlFor="rand-max" className="text-[12px] font-semibold">Max</label><Input id="rand-max" type="number" value={String(max)} onChange={(e) => setMax(Number(e.target.value) || 100)} className="mt-1" /></div>
            </div>
          ) : null}
          {mode === "dice" ? (
            <div><label htmlFor="rand-dice-sides" className="text-[12px] font-semibold">Sides per die (e.g. 6, 20)</label><Input id="rand-dice-sides" type="number" min={2} max={1000} value={String(diceSides)} onChange={(e) => setDiceSides(Number(e.target.value) || 6)} className="mt-1" /></div>
          ) : null}
          {mode === "picker" ? (
            <div><label htmlFor="rand-picker-list" className="text-[12px] font-semibold">Choices (one per line)</label><Textarea id="rand-picker-list" value={pickerList} onChange={(e) => setPickerList(e.target.value)} className="mt-1 min-h-[110px]" /></div>
          ) : (
            <div><label htmlFor="rand-qty" className="text-[12px] font-semibold">Quantity</label><Input id="rand-qty" type="number" min={1} max={30} value={String(count)} onChange={(e) => setCount(Number(e.target.value) || 5)} className="mt-1" /></div>
          )}
        </div>
      }
      onGenerate={() => generate()}
      generateLabel={mode === "picker" ? "Pick Winner" : mode === "dice" ? "Roll Dice" : "Roll Again"}
      outputTitle="Generated Results"
      items={items.map((v, i) => ({ id: `${i}`, value: v }))}
      copyAllValue={items.join("\n")}
      statusText={`CSPRNG · ${mode}`}
    />
  );
}
