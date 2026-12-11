export function computeShannonEntropy(bytes: Uint8Array): number {
  if (bytes.length === 0) return 0;
  const counts = new Uint32Array(256);
  const sampleLen = Math.min(bytes.length, 256 * 1024);
  for (let i = 0; i < sampleLen; i++) counts[bytes[i]!]! += 1;
  let entropy = 0;
  for (let i = 0; i < 256; i++) {
    const c = counts[i]!;
    if (c === 0) continue;
    const p = c / sampleLen;
    entropy -= p * Math.log2(p);
  }
  return Number(entropy.toFixed(3));
}

export interface RenameRule {
  find: string;
  replace: string;
  prefix: string;
  suffix: string;
  caseMode: "keep" | "lower" | "slug";
  addIndex: boolean;
}

export function previewRenamedFilename(original: string, index: number, rule: RenameRule): string {
  const dot = original.lastIndexOf(".");
  let stem = dot > 0 ? original.slice(0, dot) : original;
  const ext = dot > 0 ? original.slice(dot) : "";

  if (rule.find) stem = stem.split(rule.find).join(rule.replace);
  if (rule.caseMode === "lower") stem = stem.toLowerCase();
  if (rule.caseMode === "slug") stem = stem.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  const seq = rule.addIndex ? `-${String(index + 1).padStart(3, "0")}` : "";
  return `${rule.prefix}${stem}${rule.suffix}${seq}${ext}`;
}
