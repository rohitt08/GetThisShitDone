"use client";

import { Kbd } from "@frontend/components/Kbd";
import { Dialog } from "@frontend/components/Popover";
import { useUi } from "@frontend/hooks/useUi";

const SHORTCUTS = [
  { combo: "mod+k", label: "Open command palette", note: "Works anywhere" },
  { combo: "shift+?", label: "Show keyboard shortcuts", note: "Global help" },
  { combo: "/", label: "Focus hub search filter", note: "On category pages" },
  { combo: "mod+o", label: "Open file picker", note: "On Home or Dropzone tools" },
  { combo: "esc", label: "Close modal, sheet, or popover", note: "Dismisses active overlay" },
] as const;

export function ShortcutsModal() {
  const { shortcutsOpen, closeShortcuts } = useUi();

  return (
    <Dialog
      open={shortcutsOpen}
      onClose={closeShortcuts}
      title="Keyboard shortcuts"
      description="Navigate the toolbox and tools directly from your keyboard."
      maxWidthClass="w-[min(94vw,560px)]"
    >
      <div className="divide-y divide-[var(--line-soft)] px-5 py-2">
        {SHORTCUTS.map((item) => (
          <div
            key={item.combo}
            className="flex items-center justify-between gap-4 py-3"
          >
            <div>
              <p className="font-display text-[13.5px] font-semibold text-[var(--ink)]">
                {item.label}
              </p>
              <p className="text-[12px] text-[var(--ink-3)]">{item.note}</p>
            </div>
            <Kbd combo={item.combo} />
          </div>
        ))}
      </div>
    </Dialog>
  );
}
