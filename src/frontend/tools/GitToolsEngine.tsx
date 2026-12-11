"use client";

import { useMemo, useState } from "react";
import {
  GeneratorBuilderLayout,
  Input,
  InspectorMetricGrid,
  InspectorValidatorLayout,
  Select,
  Textarea,
} from "@frontend/workspace";
import { Chip, Checkbox, SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  buildBranchName,
  buildGitignore,
  GITIGNORE_TEMPLATES,
  parseGithubUrl,
  parseSemver,
} from "@backend/processors/git-tools";

type GitMode = "gitignore" | "commit" | "branch" | "semver" | "github";

const MODE_OPTIONS: readonly SegmentOption<GitMode>[] = [
  { value: "gitignore", label: ".gitignore" },
  { value: "commit", label: "Commit" },
  { value: "branch", label: "Branch" },
  { value: "semver", label: "SemVer" },
  { value: "github", label: "GitHub URL" },
];

export default function GitToolsEngine({ preset, initialText }: ToolEngineProps) {
  const initMode: GitMode =
    preset?.mode === "commit" ||
    preset?.mode === "branch" ||
    preset?.mode === "semver" ||
    preset?.mode === "github"
      ? (preset.mode as GitMode)
      : "gitignore";

  const [mode, setMode] = useState<GitMode>(initMode);
  const [selectedStacks, setSelectedStacks] = useState<string[]>(["Node", "NextJS", "macOS", "VSCode"]);

  const [commitType, setCommitType] = useState("feat");
  const [commitScope, setCommitScope] = useState("tools");
  const [commitDesc, setCommitDesc] = useState("add local gitignore and semver builder");
  const [commitBody, setCommitBody] = useState("");
  const [breaking, setBreaking] = useState(false);

  const [branchPrefix, setBranchPrefix] = useState("feat");
  const [branchTicket, setBranchTicket] = useState("UK-104");
  const [branchDesc, setBranchDesc] = useState("Support offline PDF compression");

  const [semverInput, setSemverInput] = useState(() => (initMode === "semver" && initialText) || "2.14.3-beta.1+build.42");
  const [ghUrl, setGhUrl] = useState(() => (initMode === "github" && initialText) || "https://github.com/getthisshitdone/toolbox/blob/main/package.json");

  const gitignoreText = useMemo(() => buildGitignore(selectedStacks), [selectedStacks]);
  const commitMsg = useMemo(() => {
    const scopePart = commitScope.trim() ? `(${commitScope.trim()})` : "";
    const bang = breaking ? "!" : "";
    const head = `${commitType}${scopePart}${bang}: ${commitDesc.trim() || "update code"}`;
    const parts = [head];
    if (commitBody.trim()) parts.push(commitBody.trim());
    if (breaking) parts.push("BREAKING CHANGE: review migration notes before upgrading.");
    return parts.join("\n\n");
  }, [breaking, commitBody, commitDesc, commitScope, commitType]);

  const branchName = useMemo(
    () => buildBranchName(branchPrefix, branchTicket, branchDesc),
    [branchDesc, branchPrefix, branchTicket]
  );

  const semverRes = useMemo(() => (mode === "semver" ? parseSemver(semverInput) : null), [mode, semverInput]);
  const ghRes = useMemo(() => (mode === "github" ? parseGithubUrl(ghUrl) : null), [ghUrl, mode]);

  if (mode === "semver" || mode === "github") {
    const err = mode === "semver" ? (semverRes && !semverRes.ok ? semverRes.error : null) : ghRes && !ghRes.ok ? ghRes.error : null;
    return (
      <InspectorValidatorLayout
        controls={<SegmentedControl ariaLabel="Git tool mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />}
        inputSection={
          mode === "semver" ? (
            <Input aria-label="SemVer version string" monospace value={semverInput} onChange={(e) => setSemverInput(e.target.value)} />
          ) : (
            <Input aria-label="GitHub repository or file URL" monospace value={ghUrl} onChange={(e) => setGhUrl(e.target.value)} />
          )
        }
        error={err}
        statusText={
          mode === "semver" && semverRes?.ok
            ? semverRes.meta?.statusNote ?? null
            : mode === "github" && ghRes?.ok
              ? ghRes.meta?.statusNote ?? null
              : "Ready"
        }
      >
        {mode === "semver" && semverRes?.ok ? (
          <InspectorMetricGrid
            metrics={[
              { label: "Major", value: semverRes.data.major },
              { label: "Minor", value: semverRes.data.minor },
              { label: "Patch", value: semverRes.data.patch },
              { label: "Prerelease", value: semverRes.data.prerelease || "—" },
              { label: "Bump Patch", value: semverRes.data.nextPatch, copyValue: semverRes.data.nextPatch },
              { label: "Bump Minor", value: semverRes.data.nextMinor, copyValue: semverRes.data.nextMinor },
              { label: "Bump Major", value: semverRes.data.nextMajor, copyValue: semverRes.data.nextMajor },
            ]}
          />
        ) : null}

        {mode === "github" && ghRes?.ok ? (
          <InspectorMetricGrid
            metrics={[
              { label: "Owner", value: ghRes.data.owner, copyValue: ghRes.data.owner },
              { label: "Repository", value: ghRes.data.repo, copyValue: ghRes.data.repo },
              { label: "Kind", value: ghRes.data.kind },
              { label: "Branch / ID", value: ghRes.data.refOrId || "—" },
              { label: "Clone HTTPS", value: ghRes.data.cloneHttps, copyValue: ghRes.data.cloneHttps },
              { label: "Clone SSH", value: ghRes.data.cloneSsh, copyValue: ghRes.data.cloneSsh },
              ...(ghRes.data.rawFileUrl ? [{ label: "Raw File URL", value: ghRes.data.rawFileUrl, copyValue: ghRes.data.rawFileUrl }] : []),
            ]}
          />
        ) : null}
      </InspectorValidatorLayout>
    );
  }

  return (
    <GeneratorBuilderLayout
      controlsTitle="Git Generator Settings"
      presets={
        <SegmentedControl ariaLabel="Git tool mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
      }
      controls={
        mode === "gitignore" ? (
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(GITIGNORE_TEMPLATES).map((stack) => {
              const active = selectedStacks.includes(stack);
              return (
                <Chip
                  key={stack}
                  active={active}
                  onClick={() =>
                    setSelectedStacks((prev) =>
                      prev.includes(stack) ? prev.filter((x) => x !== stack) : [...prev, stack]
                    )
                  }
                >
                  {stack}
                </Chip>
              );
            })}
          </div>
        ) : mode === "commit" ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <Select aria-label="Commit type" value={commitType} onChange={(e) => setCommitType(e.target.value)}>
                {["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Select>
              <Input aria-label="Scope" value={commitScope} onChange={(e) => setCommitScope(e.target.value)} placeholder="scope" />
            </div>
            <Input aria-label="Short description" value={commitDesc} onChange={(e) => setCommitDesc(e.target.value)} />
            <Textarea aria-label="Body" value={commitBody} onChange={(e) => setCommitBody(e.target.value)} placeholder="Optional motivation or context..." className="min-h-[80px]" />
            <Checkbox checked={breaking} onCheckedChange={setBreaking} label="Breaking change (!)" />
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <Select aria-label="Branch prefix" value={branchPrefix} onChange={(e) => setBranchPrefix(e.target.value)}>
                <option value="feat">feat/</option>
                <option value="fix">fix/</option>
                <option value="chore">chore/</option>
                <option value="docs">docs/</option>
                <option value="refactor">refactor/</option>
              </Select>
              <Input aria-label="Issue key" value={branchTicket} onChange={(e) => setBranchTicket(e.target.value)} placeholder="ENG-101" />
            </div>
            <Input aria-label="Task summary" value={branchDesc} onChange={(e) => setBranchDesc(e.target.value)} />
          </div>
        )
      }
      outputTitle={mode === "gitignore" ? ".gitignore Output" : mode === "commit" ? "Commit Message" : "Git Branch Command"}
      items={
        mode === "gitignore"
          ? [{ id: "gi", value: gitignoreText }]
          : mode === "commit"
            ? [{ id: "cm", value: commitMsg }, { id: "cmd", label: "Git CLI command", value: `git commit -m ${JSON.stringify(commitMsg.split("\n")[0])}` }]
            : [{ id: "br", label: "Branch Name", value: branchName }, { id: "sw", label: "Checkout Command", value: `git switch -c ${branchName}` }]
      }
      copyAllValue={mode === "gitignore" ? gitignoreText : mode === "commit" ? commitMsg : branchName}
      downloadValue={mode === "gitignore" ? gitignoreText : mode === "commit" ? commitMsg : branchName}
      downloadFilename={mode === "gitignore" ? ".gitignore" : "git-output.txt"}
      statusText={`Mode: ${mode}`}
    />
  );
}
