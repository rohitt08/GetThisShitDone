const STOP_WORDS = new Set(["a", "an", "and", "the", "of", "in", "on", "to", "for", "with"]);

export interface SlugOptions {
  separator?: "-" | "_" | ".";
  lowercase?: boolean;
  removeStopWords?: boolean;
  maxLength?: number;
}

export function slugifyText(input: string, opts: SlugOptions = {}): string {
  const sep = opts.separator ?? "-";
  const normalized = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "");

  let tokens = normalized
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((t) => (opts.lowercase === false ? t : t.toLowerCase()));

  if (opts.removeStopWords) {
    const filtered = tokens.filter((t) => !STOP_WORDS.has(t.toLowerCase()));
    if (filtered.length > 0) tokens = filtered;
  }

  let slug = tokens.join(sep);
  if (opts.maxLength && opts.maxLength > 0 && slug.length > opts.maxLength) {
    slug = slug.slice(0, opts.maxLength).replace(new RegExp(`\\${sep}+$`), "");
  }
  return slug;
}

export function slugifyLines(input: string, opts: SlugOptions = {}): string {
  return input
    .split(/\r?\n/)
    .map((line) => (line.trim() ? slugifyText(line, opts) : ""))
    .join("\n");
}
