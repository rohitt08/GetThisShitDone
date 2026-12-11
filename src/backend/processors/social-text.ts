export const SOCIAL_PLATFORM_LIMITS = [
  { id: "x", name: "X / Twitter", limit: 280 },
  { id: "bluesky", name: "Bluesky", limit: 300 },
  { id: "threads", name: "Threads / Mastodon", limit: 500 },
  { id: "instagram", name: "Instagram Caption", limit: 2200 },
  { id: "linkedin", name: "LinkedIn Post", limit: 3000 },
  { id: "youtube-title", name: "YouTube Title", limit: 100 },
] as const;

export function formatSocialCaption(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => (line.trim() === "" ? "\u2063" : line.trimEnd()))
    .join("\n");
}

export function buildHashtags(rawWords: string): string {
  const words = rawWords
    .split(/[\s,;#\n\r]+/)
    .map((w) => w.replace(/[^a-zA-Z0-9_-]/g, ""))
    .filter(Boolean);
  const formatted = words.map((w) => {
    const camel = w
      .split(/[-_]+/)
      .filter(Boolean)
      .map((seg) => seg[0]!.toUpperCase() + seg.slice(1))
      .join("");
    return `#${camel}`;
  });
  return Array.from(new Set(formatted)).join(" ");
}

export function splitIntoThread(text: string, maxChars = 280, numbered = true): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const reserve = numbered ? 8 : 0;
  const effectiveMax = Math.max(40, maxChars - reserve);
  const chunks: string[] = [];
  let buf = "";

  for (const s of sentences) {
    if (s.length > effectiveMax) {
      if (buf) { chunks.push(buf); buf = ""; }
      const words = s.split(" ");
      for (const w of words) {
        if ((buf + " " + w).trim().length > effectiveMax) {
          if (buf) chunks.push(buf);
          buf = w;
        } else {
          buf = buf ? `${buf} ${w}` : w;
        }
      }
    } else if ((buf + " " + s).trim().length > effectiveMax) {
      chunks.push(buf);
      buf = s;
    } else {
      buf = buf ? `${buf} ${s}` : s;
    }
  }
  if (buf) chunks.push(buf);
  if (!numbered || chunks.length <= 1) return chunks;
  return chunks.map((c, idx) => `${c} (${idx + 1}/${chunks.length})`);
}

export function redactSensitiveText(
  text: string,
  mask = "[REDACTED]",
  rules = { emails: true, phones: true, cards: true, ips: true, secrets: true }
): { redacted: string; hitCount: number } {
  let out = text;
  let hits = 0;
  const sub = (re: RegExp, label?: string) => {
    out = out.replace(re, () => {
      hits += 1;
      return label ?? mask;
    });
  };
  if (rules.emails) sub(/[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}/g);
  if (rules.cards) sub(/\b(?:\d[ -]*?){13,16}\b/g);
  if (rules.phones) sub(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}\b/g);
  if (rules.ips) sub(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g);
  if (rules.secrets) sub(/\b(?:sk_live|sk_test|pk_live|ghp|gho|xoxb)_[A-Za-z0-9_-]{8,}\b/g);
  return { redacted: out, hitCount: hits };
}
