"use client";

import { useMemo, useState } from "react";
import {
  Input,
  InspectorMetricGrid,
  InspectorSection,
  InspectorValidatorLayout,
} from "@frontend/workspace";
import { SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  calculateIpv4Subnet,
  calculateIpv6Subnet,
  formatIpv4,
  ipRangeToCidr,
  parseIpv4,
  splitCidrSubnets,
} from "@backend/processors/network";

type NetMode = "subnet" | "split" | "range" | "ipv6" | "convert";

const MODE_OPTIONS: readonly SegmentOption<NetMode>[] = [
  { value: "subnet", label: "IPv4 Subnet" },
  { value: "split", label: "Split CIDR" },
  { value: "range", label: "Range → CIDR" },
  { value: "ipv6", label: "IPv6" },
  { value: "convert", label: "IP Convert" },
];

export default function NetworkToolsEngine({ preset, initialText }: ToolEngineProps) {
  const initMode: NetMode =
    preset?.mode === "split" ||
    preset?.mode === "range" ||
    preset?.mode === "ipv6" ||
    preset?.mode === "convert"
      ? (preset.mode as NetMode)
      : "subnet";

  const [mode, setMode] = useState<NetMode>(initMode);
  const [cidr, setCidr] = useState(() => initialText ?? "192.168.10.0/24");
  const [splitPrefix, setSplitPrefix] = useState(26);
  const [rangeStart, setRangeStart] = useState("10.0.0.0");
  const [rangeEnd, setRangeEnd] = useState("10.0.3.255");
  const [ipv6Input, setIpv6Input] = useState("2001:db8:85a3::8a2e:370:7334/64");
  const [ipConvertInput, setIpConvertInput] = useState("192.168.1.1");

  const subnetRes = useMemo(
    () => (mode === "subnet" ? calculateIpv4Subnet(cidr) : null),
    [cidr, mode]
  );
  const splitRes = useMemo(
    () => (mode === "split" ? splitCidrSubnets(cidr, splitPrefix) : null),
    [cidr, mode, splitPrefix]
  );
  const rangeRes = useMemo(
    () => (mode === "range" ? ipRangeToCidr(rangeStart, rangeEnd) : null),
    [mode, rangeEnd, rangeStart]
  );
  const ipv6Res = useMemo(
    () => (mode === "ipv6" ? calculateIpv6Subnet(ipv6Input) : null),
    [ipv6Input, mode]
  );
  const convertRes = useMemo(() => {
    if (mode !== "convert") return null;
    const raw = ipConvertInput.trim();
    if (/^\d+$/.test(raw)) {
      const n = Number(raw);
      if (n < 0 || n > 0xffffffff) {
        return {
          ok: false as const,
          error: { title: "Integer out of IPv4 range", reason: "Must be 0–4294967295.", action: "Enter a 32-bit unsigned integer." },
        };
      }
      return { ok: true as const, data: n };
    }
    if (/^0x[0-9a-fA-F]{1,8}$/.test(raw)) {
      return { ok: true as const, data: Number.parseInt(raw.slice(2), 16) };
    }
    return parseIpv4(raw);
  }, [ipConvertInput, mode]);

  const activeError =
    (subnetRes && !subnetRes.ok && subnetRes.error) ||
    (splitRes && !splitRes.ok && splitRes.error) ||
    (rangeRes && !rangeRes.ok && rangeRes.error) ||
    (ipv6Res && !ipv6Res.ok && ipv6Res.error) ||
    (convertRes && !convertRes.ok && convertRes.error) ||
    null;

  return (
    <InspectorValidatorLayout
      controls={<SegmentedControl ariaLabel="Network tool mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />}
      inputSection={
        mode === "range" ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Input aria-label="Start IPv4" monospace value={rangeStart} onChange={(e) => setRangeStart(e.target.value)} placeholder="10.0.0.0" />
            <Input aria-label="End IPv4" monospace value={rangeEnd} onChange={(e) => setRangeEnd(e.target.value)} placeholder="10.0.3.255" />
          </div>
        ) : mode === "split" ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-[200px] flex-1">
              <Input aria-label="Base CIDR" monospace value={cidr} onChange={(e) => setCidr(e.target.value)} placeholder="10.0.0.0/24" />
            </div>
            <Input
              aria-label="New prefix"
              type="number"
              min={1}
              max={32}
              value={String(splitPrefix)}
              onChange={(e) => setSplitPrefix(Number(e.target.value) || 26)}
              className="w-28 font-mono"
            />
          </div>
        ) : mode === "ipv6" ? (
          <Input aria-label="IPv6 CIDR" monospace value={ipv6Input} onChange={(e) => setIpv6Input(e.target.value)} placeholder="2001:db8::1/64" />
        ) : mode === "convert" ? (
          <Input aria-label="IPv4 / Decimal / Hex" monospace value={ipConvertInput} onChange={(e) => setIpConvertInput(e.target.value)} placeholder="192.168.1.1 or 3232235777 or 0xc0a80101" />
        ) : (
          <Input aria-label="IPv4 CIDR" monospace value={cidr} onChange={(e) => setCidr(e.target.value)} placeholder="192.168.1.0/24" />
        )
      }
      onSample={() => {
        setCidr("172.16.0.0/22");
        setSplitPrefix(24);
        setRangeStart("192.168.1.10");
        setRangeEnd("192.168.1.100");
        setIpv6Input("fe80::1ff:fe23:4567:890a/64");
        setIpConvertInput("10.20.30.40");
      }}
      error={activeError}
      statusText={subnetRes?.ok ? subnetRes.meta?.statusNote ?? null : "Ready"}
    >
      {mode === "subnet" && subnetRes?.ok ? (
        <InspectorMetricGrid
          metrics={[
            { label: "CIDR Network", value: subnetRes.data.cidr, copyValue: subnetRes.data.cidr },
            { label: "Subnet Mask", value: subnetRes.data.subnetMask, copyValue: subnetRes.data.subnetMask },
            { label: "Wildcard Mask", value: subnetRes.data.wildcardMask, copyValue: subnetRes.data.wildcardMask },
            { label: "Broadcast", value: subnetRes.data.broadcastAddress, copyValue: subnetRes.data.broadcastAddress },
            { label: "First Host", value: subnetRes.data.firstHost, copyValue: subnetRes.data.firstHost },
            { label: "Last Host", value: subnetRes.data.lastHost, copyValue: subnetRes.data.lastHost },
            { label: "Usable Hosts", value: subnetRes.data.usableHosts.toLocaleString() },
            { label: "Class / Scope", value: `${subnetRes.data.ipClass} · ${subnetRes.data.isPrivate ? "Private" : "Public"}`, monospace: false },
          ]}
        />
      ) : null}

      {mode === "split" && splitRes?.ok ? (
        <InspectorSection title="Split Subnets" badge={`${splitRes.data.length}`} copyValue={splitRes.data.join("\n")}>
          <div className="grid grid-cols-1 gap-1.5 font-mono text-[12.5px] sm:grid-cols-2 lg:grid-cols-4">
            {splitRes.data.map((sub) => (
              <div key={sub} className="rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface-2)] px-2.5 py-1.5">
                {sub}
              </div>
            ))}
          </div>
        </InspectorSection>
      ) : null}

      {mode === "range" && rangeRes?.ok ? (
        <InspectorSection title="Minimal CIDR Blocks" badge={`${rangeRes.data.length}`} copyValue={rangeRes.data.join("\n")}>
          <div className="space-y-1.5 font-mono text-[13px]">
            {rangeRes.data.map((c) => (
              <div key={c} className="rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface-2)] px-3 py-1.5">
                {c}
              </div>
            ))}
          </div>
        </InspectorSection>
      ) : null}

      {mode === "ipv6" && ipv6Res?.ok ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Compressed", value: ipv6Res.data.compressed, copyValue: ipv6Res.data.compressed },
            { label: "Expanded", value: ipv6Res.data.expanded, copyValue: ipv6Res.data.expanded },
            { label: "Network Start", value: ipv6Res.data.networkAddress, copyValue: ipv6Res.data.networkAddress },
            { label: "Network End", value: ipv6Res.data.lastAddress, copyValue: ipv6Res.data.lastAddress },
          ]}
        />
      ) : null}

      {mode === "convert" && convertRes?.ok ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Dotted IPv4", value: formatIpv4(convertRes.data), copyValue: formatIpv4(convertRes.data) },
            { label: "32-bit Decimal", value: String(convertRes.data >>> 0), copyValue: String(convertRes.data >>> 0) },
            { label: "Hexadecimal", value: `0x${(convertRes.data >>> 0).toString(16).padStart(8, "0")}`, copyValue: `0x${(convertRes.data >>> 0).toString(16).padStart(8, "0")}` },
            {
              label: "Binary",
              value: formatIpv4(convertRes.data).split(".").map((o) => Number(o).toString(2).padStart(8, "0")).join("."),
            },
          ]}
        />
      ) : null}
    </InspectorValidatorLayout>
  );
}
