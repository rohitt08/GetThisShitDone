import type { ToolResult } from "@backend/catalog/types";

export interface SubnetResult {
  cidr: string;
  networkAddress: string;
  broadcastAddress: string;
  subnetMask: string;
  wildcardMask: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  ipClass: string;
  isPrivate: boolean;
  binaryMask: string;
  integerValue: number;
}

export function parseIpv4(ip: string): ToolResult<number> {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) {
    return {
      ok: false,
      error: { title: "Invalid IPv4 address", reason: "Expected 4 dotted octets (e.g. 192.168.1.0).", action: "Check octet count and dots." },
    };
  }
  let val = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) {
      return { ok: false, error: { title: "Invalid octet", reason: `"${part}" is not an integer.`, action: "Use digits 0–255." } };
    }
    const n = Number(part);
    if (n < 0 || n > 255) {
      return { ok: false, error: { title: "Octet out of range", reason: `${n} must be between 0 and 255.`, action: "Use valid IPv4 octets." } };
    }
    val = ((val << 8) | n) >>> 0;
  }
  return { ok: true, data: val };
}

export function formatIpv4(num: number): string {
  const u = num >>> 0;
  return [(u >>> 24) & 255, (u >>> 16) & 255, (u >>> 8) & 255, u & 255].join(".");
}

function prefixToMask(prefix: number): number {
  if (prefix <= 0) return 0;
  if (prefix >= 32) return 0xffffffff;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

export function calculateIpv4Subnet(cidrInput: string): ToolResult<SubnetResult> {
  const trimmed = cidrInput.trim();
  const [ipPart, prefixPart] = trimmed.split("/");
  const prefix = prefixPart === undefined ? 24 : Number(prefixPart);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return {
      ok: false,
      error: { title: "Invalid CIDR prefix", reason: `Prefix "/${prefixPart}" must be an integer 0–32.`, action: "Example: 192.168.1.0/24" },
    };
  }
  const ipRes = parseIpv4(ipPart ?? "");
  if (!ipRes.ok) return ipRes;

  const ipNum = ipRes.data;
  const mask = prefixToMask(prefix);
  const wildcard = (~mask) >>> 0;
  const network = (ipNum & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalAddresses = 2 ** (32 - prefix);
  const usableHosts = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, totalAddresses - 2);
  const firstHost = prefix >= 31 ? network : (network + 1) >>> 0;
  const lastHost = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;

  const firstOctet = (network >>> 24) & 255;
  const secondOctet = (network >>> 16) & 255;
  const ipClass =
    firstOctet < 128 ? "A" : firstOctet < 192 ? "B" : firstOctet < 224 ? "C" : firstOctet < 240 ? "D (Multicast)" : "E (Reserved)";
  const isPrivate =
    firstOctet === 10 ||
    (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) ||
    (firstOctet === 192 && secondOctet === 168) ||
    firstOctet === 127;

  return {
    ok: true,
    data: {
      cidr: `${formatIpv4(network)}/${prefix}`,
      networkAddress: formatIpv4(network),
      broadcastAddress: formatIpv4(broadcast),
      subnetMask: formatIpv4(mask),
      wildcardMask: formatIpv4(wildcard),
      firstHost: formatIpv4(firstHost),
      lastHost: formatIpv4(lastHost),
      totalAddresses,
      usableHosts,
      ipClass,
      isPrivate,
      binaryMask: formatIpv4(mask)
        .split(".")
        .map((o) => Number(o).toString(2).padStart(8, "0"))
        .join("."),
      integerValue: ipNum,
    },
    meta: { statusNote: `${formatIpv4(network)}/${prefix} · ${usableHosts.toLocaleString()} usable hosts` },
  };
}

export function splitCidrSubnets(cidrInput: string, newPrefix: number): ToolResult<string[]> {
  const base = calculateIpv4Subnet(cidrInput);
  if (!base.ok) return base;
  const origPrefix = Number(base.data.cidr.split("/")[1]);
  if (!Number.isInteger(newPrefix) || newPrefix <= origPrefix || newPrefix > 32) {
    return {
      ok: false,
      error: {
        title: "Invalid target prefix",
        reason: `New prefix /${newPrefix} must be larger than /${origPrefix} and <= /32.`,
        action: `Try /${Math.min(32, origPrefix + 2)}.`,
      },
    };
  }
  const splits = newPrefix - origPrefix;
  if (splits > 10) {
    return {
      ok: false,
      error: {
        title: "Too many subnets",
        reason: `Splitting by ${splits} bits produces ${2 ** splits} subnets (capped at 1024 for browser display).`,
        action: "Choose a smaller prefix increment.",
      },
    };
  }
  const baseNet = parseIpv4(base.data.networkAddress);
  if (!baseNet.ok) return baseNet;
  const blockSize = 2 ** (32 - newPrefix);
  const count = 2 ** splits;
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(`${formatIpv4((baseNet.data + i * blockSize) >>> 0)}/${newPrefix}`);
  }
  return { ok: true, data: out, meta: { statusNote: `${out.length} subnets generated` } };
}

export function ipRangeToCidr(startIp: string, endIp: string): ToolResult<string[]> {
  const aRes = parseIpv4(startIp);
  if (!aRes.ok) return aRes;
  const bRes = parseIpv4(endIp);
  if (!bRes.ok) return bRes;
  let start = Math.min(aRes.data, bRes.data);
  const end = Math.max(aRes.data, bRes.data);
  const cidrs: string[] = [];

  while (start <= end) {
    let maxSize = 32;
    while (maxSize > 0) {
      const mask = prefixToMask(maxSize - 1);
      if ((start & mask) !== start) break;
      const blockEnd = (start | (~mask >>> 0)) >>> 0;
      if (blockEnd > end) break;
      maxSize -= 1;
    }
    cidrs.push(`${formatIpv4(start)}/${maxSize}`);
    const step = 2 ** (32 - maxSize);
    if (start + step > 0xffffffff) break;
    start = (start + step) >>> 0;
  }
  return { ok: true, data: cidrs, meta: { statusNote: `${cidrs.length} minimal CIDR blocks` } };
}

export interface Ipv6Result {
  expanded: string;
  compressed: string;
  networkAddress: string;
  lastAddress: string;
  prefix: number;
  binaryHex: string;
}

function expandIpv6Groups(addr: string): ToolResult<number[]> {
  const clean = addr.trim().toLowerCase();
  if (!clean) return { ok: false, error: { title: "Empty IPv6", reason: "Enter an IPv6 address.", action: "Example: 2001:db8::1/64" } };
  const halves = clean.split("::");
  if (halves.length > 2) {
    return { ok: false, error: { title: "Invalid IPv6", reason: "IPv6 cannot contain multiple '::' compressions.", action: "Keep at most one '::'." } };
  }
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - (left.length + right.length);
  if ((halves.length === 1 && left.length !== 8) || (halves.length === 2 && missing < 0)) {
    return { ok: false, error: { title: "Invalid IPv6 hextets", reason: "Expected 8 16-bit groups.", action: "Check colon separators." } };
  }
  const allParts = halves.length === 2 ? [...left, ...Array<string>(missing).fill("0"), ...right] : left;
  const nums: number[] = [];
  for (const p of allParts) {
    if (!/^[0-9a-f]{1,4}$/.test(p)) {
      return { ok: false, error: { title: "Invalid hextet", reason: `"${p}" is not a valid 16-bit hex segment.`, action: "Use 1–4 hex digits per segment." } };
    }
    nums.push(Number.parseInt(p, 16));
  }
  return { ok: true, data: nums };
}

function compressIpv6Groups(groups: number[]): string {
  const hexes = groups.map((g) => g.toString(16));
  let bestStart = -1;
  let bestLen = 0;
  for (let i = 0; i < hexes.length; ) {
    if (hexes[i] === "0") {
      let j = i;
      while (j < hexes.length && hexes[j] === "0") j++;
      if (j - i > bestLen && j - i > 1) {
        bestStart = i;
        bestLen = j - i;
      }
      i = j;
    } else i++;
  }
  if (bestStart === -1) return hexes.join(":");
  const before = hexes.slice(0, bestStart).join(":");
  const after = hexes.slice(bestStart + bestLen).join(":");
  return `${before}::${after}`;
}

export function calculateIpv6Subnet(input: string): ToolResult<Ipv6Result> {
  const [addr, prefixRaw] = input.trim().split("/");
  const prefix = prefixRaw === undefined ? 64 : Number(prefixRaw);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 128) {
    return { ok: false, error: { title: "Invalid IPv6 prefix", reason: "Prefix must be 0–128.", action: "Example: 2001:db8::/48" } };
  }
  const gRes = expandIpv6Groups(addr ?? "");
  if (!gRes.ok) return gRes;

  let val = 0n;
  for (const g of gRes.data) val = (val << 16n) | BigInt(g);
  const allOnes = (1n << 128n) - 1n;
  const hostBits = BigInt(128 - prefix);
  const net = prefix === 0 ? 0n : (val >> hostBits) << hostBits;
  const last = net | ((1n << hostBits) - 1n);

  const toGroups = (n: bigint): number[] => {
    const out: number[] = [];
    let tmp = n & allOnes;
    for (let i = 0; i < 8; i++) {
      out.unshift(Number(tmp & 0xffffn));
      tmp >>= 16n;
    }
    return out;
  };

  return {
    ok: true,
    data: {
      expanded: gRes.data.map((g) => g.toString(16).padStart(4, "0")).join(":"),
      compressed: compressIpv6Groups(gRes.data),
      networkAddress: compressIpv6Groups(toGroups(net)),
      lastAddress: compressIpv6Groups(toGroups(last)),
      prefix,
      binaryHex: `0x${val.toString(16).padStart(32, "0")}`,
    },
    meta: { statusNote: `IPv6 /${prefix}` },
  };
}
