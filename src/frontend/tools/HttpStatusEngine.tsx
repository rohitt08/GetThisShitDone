"use client";

import { useMemo, useState } from "react";
import { ReferenceDirectoryLayout, type ReferenceColumn } from "@frontend/workspace";
import { HTTP_STATUS_CODES, type HttpStatusEntry } from "@backend/processors/references";

export default function HttpStatusEngine() {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");

  const groups = useMemo(
    () => [
      { id: "all", label: "All", count: HTTP_STATUS_CODES.length },
      ...(["1xx", "2xx", "3xx", "4xx", "5xx"] as const).map((cat) => ({
        id: cat,
        label: cat,
        count: HTTP_STATUS_CODES.filter((c) => c.category === cat).length,
      })),
    ],
    []
  );

  const rows = useMemo(
    () =>
      HTTP_STATUS_CODES.filter((item) => {
        if (group !== "all" && item.category !== group) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          String(item.code).includes(q) ||
          item.phrase.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }),
    [group, search]
  );

  const columns: ReferenceColumn<HttpStatusEntry>[] = [
    { key: "code", header: "Code", render: (r) => <span className="font-mono font-extrabold text-[var(--ink)]">{r.code}</span> },
    { key: "phrase", header: "Reason Phrase", render: (r) => <span className="font-semibold">{r.phrase}</span> },
    { key: "cat", header: "Class", render: (r) => <span className="font-mono text-[12px] text-[var(--ink-3)]">{r.category}</span> },
    { key: "desc", header: "Meaning", render: (r) => r.description },
  ];

  return (
    <ReferenceDirectoryLayout
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search status code (e.g. 404, 429, gateway)…"
      groups={groups}
      activeGroup={group}
      onGroupChange={setGroup}
      totalCount={HTTP_STATUS_CODES.length}
      rows={rows}
      getRowKey={(r) => String(r.code)}
      getCopyValue={(r) => `${r.code} ${r.phrase}`}
      columns={columns}
      onClearFilters={() => { setSearch(""); setGroup("all"); }}
      statusText={`${rows.length} HTTP status codes`}
    />
  );
}
