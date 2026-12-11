"use client";

import { useMemo, useState } from "react";
import { ReferenceDirectoryLayout, type ReferenceColumn } from "@frontend/workspace";
import { MIME_TYPES_DATA, type MimeEntry } from "@backend/processors/references";

export default function MimeLookupEngine() {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");

  const groups = useMemo(
    () => [
      { id: "all", label: "All", count: MIME_TYPES_DATA.length },
      ...(["Web", "Image", "Document", "Media", "Archive"] as const).map((g) => ({
        id: g,
        label: g,
        count: MIME_TYPES_DATA.filter((m) => m.group === g).length,
      })),
    ],
    []
  );

  const rows = useMemo(
    () =>
      MIME_TYPES_DATA.filter((item) => {
        if (group !== "all" && item.group !== group) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          item.ext.toLowerCase().includes(q) ||
          item.mime.toLowerCase().includes(q) ||
          item.note.toLowerCase().includes(q)
        );
      }),
    [group, search]
  );

  const columns: ReferenceColumn<MimeEntry>[] = [
    { key: "ext", header: "Extension", render: (r) => <code className="font-mono font-bold text-[var(--ink)]">{r.ext}</code> },
    { key: "mime", header: "MIME Content-Type", render: (r) => <code className="font-mono text-[12.5px]">{r.mime}</code> },
    { key: "group", header: "Category", render: (r) => r.group },
    { key: "note", header: "Description", render: (r) => r.note },
  ];

  return (
    <ReferenceDirectoryLayout
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search extension (.webp) or MIME type (application/json)…"
      groups={groups}
      activeGroup={group}
      onGroupChange={setGroup}
      totalCount={MIME_TYPES_DATA.length}
      rows={rows}
      getRowKey={(r) => r.mime}
      getCopyValue={(r) => r.mime}
      columns={columns}
      onClearFilters={() => { setSearch(""); setGroup("all"); }}
      statusText={`${rows.length} MIME mappings`}
    />
  );
}
