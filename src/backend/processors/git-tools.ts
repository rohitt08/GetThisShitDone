import type { ToolResult } from "@backend/catalog/types";

export const GITIGNORE_TEMPLATES: Record<string, string[]> = {
  Node: ["node_modules/", "npm-debug.log*", "yarn-debug.log*", ".pnpm-store/", ".env", ".env.local"],
  NextJS: [".next/", "out/", "next-env.d.ts", ".vercel/"],
  TypeScript: ["*.tsbuildinfo", "dist/", "build/", "coverage/"],
  Python: ["__pycache__/", "*.py[cod]", ".venv/", "venv/", ".pytest_cache/", ".mypy_cache/"],
  Rust: ["target/", "Cargo.lock"],
  Go: ["bin/", "*.exe", "*.test", "*.out", "vendor/"],
  Docker: [".docker/", "*.pid"],
  macOS: [".DS_Store", ".AppleDouble", ".LSOverride"],
  Windows: ["Thumbs.db", "Desktop.ini", "$RECYCLE.BIN/"],
  VSCode: [".vscode/*", "!.vscode/extensions.json", "!.vscode/settings.json"],
  JetBrains: [".idea/", "*.iml", "out/"],
};

export function buildGitignore(selected: readonly string[]): string {
  const blocks: string[] = [];
  const seen = new Set<string>();
  for (const key of selected) {
    const entries = GITIGNORE_TEMPLATES[key];
    if (!entries) continue;
    const uniqueEntries = entries.filter((line) => {
      if (seen.has(line)) return false;
      seen.add(line);
      return true;
    });
    if (uniqueEntries.length > 0) {
      blocks.push(`# === ${key} ===\n${uniqueEntries.join("\n")}`);
    }
  }
  return blocks.join("\n\n");
}

export function buildBranchName(prefix: string, ticket: string, description: string): string {
  const cleanTicket = ticket.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  const slug = description
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const middle = [cleanTicket, slug].filter(Boolean).join("-");
  return prefix ? `${prefix}/${middle || "untitled-task"}` : middle || "untitled-task";
}

export interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease: string;
  build: string;
  normalized: string;
  nextPatch: string;
  nextMinor: string;
  nextMajor: string;
}

const SEMVER_RE = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

export function parseSemver(version: string): ToolResult<ParsedSemver> {
  const trimmed = version.trim();
  const m = SEMVER_RE.exec(trimmed);
  if (!m) {
    return {
      ok: false,
      error: { title: "Invalid SemVer", reason: `"${trimmed}" does not follow major.minor.patch.`, action: "Example: 2.14.0-beta.1+build42" },
    };
  }
  const major = Number(m[1]);
  const minor = Number(m[2]);
  const patch = Number(m[3]);
  return {
    ok: true,
    data: {
      major,
      minor,
      patch,
      prerelease: m[4] ?? "",
      build: m[5] ?? "",
      normalized: `${major}.${minor}.${patch}${m[4] ? `-${m[4]}` : ""}${m[5] ? `+${m[5]}` : ""}`,
      nextPatch: `${major}.${minor}.${patch + 1}`,
      nextMinor: `${major}.${minor + 1}.0`,
      nextMajor: `${major + 1}.0.0`,
    },
    meta: { statusNote: `SemVer ${major}.${minor}.${patch}` },
  };
}

export interface ParsedGithubUrl {
  owner: string;
  repo: string;
  kind: string;
  refOrId: string;
  filePath: string;
  cloneHttps: string;
  cloneSsh: string;
  rawFileUrl: string;
}

export function parseGithubUrl(rawUrl: string): ToolResult<ParsedGithubUrl> {
  try {
    const u = new URL(rawUrl.trim());
    if (!u.hostname.includes("github.com")) {
      return { ok: false, error: { title: "Not a GitHub URL", reason: `Host "${u.hostname}" is not github.com.`, action: "Paste a https://github.com/owner/repo URL." } };
    }
    const segs = u.pathname.split("/").filter(Boolean);
    if (segs.length < 2) {
      return { ok: false, error: { title: "Incomplete repository URL", reason: "Expected github.com/<owner>/<repo>.", action: "Provide both owner and repo." } };
    }
    const owner = segs[0]!;
    const repo = segs[1]!.replace(/\.git$/, "");
    const kind = segs[2] ?? "repo";
    const refOrId = segs[3] ?? "";
    const filePath = segs.slice(4).join("/");
    const rawFileUrl =
      kind === "blob" && refOrId && filePath
        ? `https://raw.githubusercontent.com/${owner}/${repo}/${refOrId}/${filePath}`
        : "";
    return {
      ok: true,
      data: {
        owner,
        repo,
        kind,
        refOrId,
        filePath,
        cloneHttps: `https://github.com/${owner}/${repo}.git`,
        cloneSsh: `git@github.com:${owner}/${repo}.git`,
        rawFileUrl,
      },
      meta: { statusNote: `${owner}/${repo}` },
    };
  } catch (err) {
    return {
      ok: false,
      error: { title: "Invalid URL", reason: err instanceof Error ? err.message : "Could not parse URL.", action: "Paste a full GitHub link." },
    };
  }
}
