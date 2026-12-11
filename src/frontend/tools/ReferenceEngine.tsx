"use client";

import { useMemo, useState } from "react";
import { ReferenceDirectoryLayout, type ReferenceColumn } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  getAsciiTable,
  GIT_COMMANDS_DATA,
  HTTP_HEADERS_DATA,
  type AsciiEntry,
  type GitCmdRef,
  type HttpHeaderRef,
} from "@backend/processors/references";

type RefSet = "http-headers" | "git" | "ascii";

export default function ReferenceEngine({ preset }: ToolEngineProps) {
  const refSet: RefSet =
    preset?.set === "git" ? "git" : preset?.set === "ascii" ? "ascii" : "http-headers";
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");

  const asciiAll = useMemo(() => getAsciiTable(), []);

  if (refSet === "git") {
    const groups = [
      { id: "all", label: "All", count: GIT_COMMANDS_DATA.length },
      ...["Branching", "Commits", "Undo", "Sync", "Inspect"].map((g) => ({
        id: g,
        label: g,
        count: GIT_COMMANDS_DATA.filter((x) => x.group === g).length,
      })),
    ];
    const rows = GIT_COMMANDS_DATA.filter((r) => {
      if (group !== "all" && r.group !== group) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return r.command.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
    });
    const columns: ReferenceColumn<GitCmdRef>[] = [
      { key: "cmd", header: "Command", render: (r) => <code className="font-mono font-bold text-[var(--ink)]">{r.command}</code> },
      { key: "group", header: "Group", render: (r) => <span className="text-[12px] text-[var(--ink-3)]">{r.group}</span> },
      { key: "desc", header: "Usage", render: (r) => r.description },
    ];
    return (
      <ReferenceDirectoryLayout
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Filter Git commands (e.g. rebase, stash, undo)…"
        groups={groups}
        activeGroup={group}
        onGroupChange={setGroup}
        totalCount={GIT_COMMANDS_DATA.length}
        rows={rows}
        getRowKey={(r) => r.command}
        getCopyValue={(r) => r.command}
        columns={columns}
        onClearFilters={() => { setSearch(""); setGroup("all"); }}
        statusText={`${rows.length} Git commands`}
      />
    );
  }

  if (refSet === "ascii") {
    const groups = [
      { id: "all", label: "All (0–127)", count: asciiAll.length },
      { id: "Printable", label: "Printable", count: asciiAll.filter((x) => x.group === "Printable").length },
      { id: "Control", label: "Control", count: asciiAll.filter((x) => x.group === "Control").length },
    ];
    const rows = asciiAll.filter((r) => {
      if (group !== "all" && r.group !== group) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return String(r.dec) === q || r.hex.toLowerCase().includes(q) || r.char.toLowerCase().includes(q) || r.note.toLowerCase().includes(q);
    });
    const columns: ReferenceColumn<AsciiEntry>[] = [
      { key: "dec", header: "Dec", render: (r) => <span className="font-mono">{r.dec}</span> },
      { key: "hex", header: "Hex", render: (r) => <span className="font-mono">{r.hex}</span> },
      { key: "oct", header: "Oct", render: (r) => <span className="font-mono">{r.oct}</span> },
      { key: "bin", header: "Binary", render: (r) => <span className="font-mono text-[11.5px]">{r.bin}</span> },
      { key: "char", header: "Char", render: (r) => <code className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 font-mono font-bold">{r.char}</code> },
      { key: "note", header: "Description", render: (r) => r.note },
    ];
    return (
      <ReferenceDirectoryLayout
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search decimal, hex (0x41), or character…"
        groups={groups}
        activeGroup={group}
        onGroupChange={setGroup}
        totalCount={asciiAll.length}
        rows={rows}
        getRowKey={(r) => String(r.dec)}
        getCopyValue={(r) => `${r.dec} ${r.hex} ${r.char}`}
        columns={columns}
        onClearFilters={() => { setSearch(""); setGroup("all"); }}
        statusText={`${rows.length} ASCII characters`}
      />
    );
  }

  const groups = [
    { id: "all", label: "All", count: HTTP_HEADERS_DATA.length },
    ...["Request", "Response", "Security", "Caching"].map((g) => ({
      id: g,
      label: g,
      count: HTTP_HEADERS_DATA.filter((x) => x.kind === g).length,
    })),
  ];
  const rows = HTTP_HEADERS_DATA.filter((r) => {
    if (group !== "all" && r.kind !== group) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return r.name.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q);
  });
  const columns: ReferenceColumn<HttpHeaderRef>[] = [
    { key: "name", header: "Header", render: (r) => <code className="font-mono font-bold text-[var(--ink)]">{r.name}</code> },
    { key: "kind", header: "Scope", render: (r) => <span className="text-[12px] text-[var(--ink-3)]">{r.kind}</span> },
    { key: "summary", header: "Purpose", render: (r) => r.summary },
    { key: "example", header: "Example", render: (r) => <code className="font-mono text-[11.5px] text-[var(--ink-2)]">{r.example}</code> },
  ];

  return (
    <ReferenceDirectoryLayout
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search headers (e.g. CSP, CORS, Cache-Control)…"
      groups={groups}
      activeGroup={group}
      onGroupChange={setGroup}
      totalCount={HTTP_HEADERS_DATA.length}
      rows={rows}
      getRowKey={(r) => r.name}
      getCopyValue={(r) => r.example}
      columns={columns}
      onClearFilters={() => { setSearch(""); setGroup("all"); }}
      statusText={`${rows.length} HTTP headers`}
    />
  );
}
