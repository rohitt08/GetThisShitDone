import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Braces, Code2, Eye, Layers } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CalcLayout,
  DualPaneLayout,
  GeneratorBuilderLayout,
  InspectorSection,
  InspectorValidatorLayout,
  NumField,
  ReferenceDirectoryLayout,
  ResultCard,
  ToolActions,
  ToolErrorBoundary,
  ToolHost,
  ToolLayout,
  ToolShell,
  WorkbenchPane,
  WorkbenchStudioLayout,
} from "@frontend/workspace";
import { Toaster, clearToasts } from "@frontend/components/Toaster";
import {
  countLines,
  downloadText,
  formatByteDelta,
  utf8ByteLength,
} from "@backend/files/clipboard";
import { getTool } from "@backend/catalog";
import { setHandoff } from "@backend/storage/handoff";

function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("Workspace Archetypes & Helpers", () => {
  beforeEach(() => {
    clearToasts();
    mockMatchMedia(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("computes UTF-8 byte lengths, line counts, byte deltas, and triggers downloads", () => {
    expect(utf8ByteLength("abc")).toBe(3);
    expect(utf8ByteLength("🚀")).toBe(4);
    expect(countLines("")).toBe(0);
    expect(countLines("a\nb\r\nc")).toBe(3);
    expect(formatByteDelta(385, 308)).toBe("385 B → 308 B (−20%)");
    expect(formatByteDelta(100, 150)).toBe("100 B → 150 B (+50%)");
    expect(formatByteDelta(0, 12)).toBe("0 B → 12 B");

    const createObjectURL = vi.fn(() => "blob:mock-url");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      value: createObjectURL,
      configurable: true,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      value: revokeObjectURL,
      configurable: true,
    });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    const ok = downloadText('{"ok":true}', "sample.json", "application/json");
    expect(ok).toBe(true);
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("renders ToolShell with ToolActions portal, hint banner, Related popover, and live status footer", () => {
    const baseTool = getTool("regex-tester")!;
    const toolWithHint = {
      ...baseTool,
      hint: "Regex evaluation stops automatically on catastrophic backtracking.",
    };

    render(
      <ToolShell tool={toolWithHint}>
        <ToolActions>
          <button type="button">Header Action</button>
        </ToolActions>
        <DualPaneLayout
          inputValue='{"hello": "world"}'
          outputValue='{"hello":"world"}'
          onInputChange={vi.fn()}
          onSample={vi.fn()}
          onClear={vi.fn()}
          downloadFilename="out.json"
        />
        <Toaster />
      </ToolShell>
    );

    expect(screen.getByRole("heading", { level: 1, name: "Regex Tester" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Header Action" })).toBeInTheDocument();
    expect(screen.getByText(toolWithHint.hint)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss hint" }));
    expect(screen.queryByText(toolWithHint.hint)).not.toBeInTheDocument();

    // Open Related popover
    fireEvent.click(screen.getByRole("button", { name: /Related/i }));
    expect(screen.getByText("Related tools")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All Developer tools →" })).toBeInTheDocument();

    // Status footer mirrors DualPaneLayout byte delta (18 B -> 17 B, -6%)
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent("18 B → 17 B (−6%)");
  });

  it("recovers gracefully in ToolErrorBoundary and handles handoffs + unknown slugs in ToolHost", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    let shouldThrow = true;

    function MaybeCrash() {
      if (shouldThrow) {
        throw new Error("Simulated engine failure");
      }
      return <p>Recovered cleanly</p>;
    }

    render(
      <ToolErrorBoundary>
        <MaybeCrash />
      </ToolErrorBoundary>
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Simulated engine failure");
    shouldThrow = false;
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("Recovered cleanly")).toBeInTheDocument();
    consoleError.mockRestore();

    // Unknown tool slug
    const { rerender } = render(<ToolHost toolId="does-not-exist" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Tool not found");

    // Valid tool slug with handoff file
    setHandoff("json-studio", {
      files: [new File(['{"a":1}'], "handoff.json", { type: "application/json" })],
      source: "home",
    });
    rerender(<ToolHost toolId="json-studio" />);
    expect(screen.getByRole("heading", { level: 1, name: "JSON Studio" })).toBeInTheDocument();
    await waitFor(
      () => {
        expect(screen.getByText("handoff.json (7 B)")).toBeInTheDocument();
      },
      { timeout: 5000 }
    );
  });

  it("exercises DualPaneLayout Sample, Clear, Swap, Open file, Download, and Error states", async () => {
    const onInputChange = vi.fn();
    const onSample = vi.fn();
    const onClear = vi.fn();
    const onSwap = vi.fn();
    const onFileText = vi.fn();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    Object.defineProperty(URL, "createObjectURL", {
      value: vi.fn(() => "blob:dual"),
      configurable: true,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      value: vi.fn(),
      configurable: true,
    });

    render(
      <DualPaneLayout
        inputValue="hello world"
        outputValue="aGVsbG8gd29ybGQ="
        onInputChange={onInputChange}
        onSample={onSample}
        onClear={onClear}
        onSwap={onSwap}
        onFileText={onFileText}
        accept=".txt"
        downloadFilename="encoded.txt"
        error={{
          title: "Invalid Base64",
          reason: "Unexpected character '$'",
          action: "Remove non-Base64 characters.",
          line: 1,
          column: 5,
        }}
      />
    );

    expect(screen.getByLabelText("Input")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid Base64");
    expect(screen.getByRole("alert")).toHaveTextContent("Line 1, Col 5");

    fireEvent.click(screen.getByRole("button", { name: "Sample" }));
    fireEvent.click(screen.getByRole("button", { name: "Swap" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    fireEvent.click(screen.getByRole("button", { name: "Download" }));

    expect(onSample).toHaveBeenCalledTimes(1);
    expect(onSwap).toHaveBeenCalledTimes(1);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);

    const fileInput = screen.getByLabelText("Open file") as HTMLInputElement;
    const file = new File(["from-file"], "note.txt", { type: "text/plain" });
    fireEvent.change(fileInput, { target: { files: [file] } });
    await waitFor(() => {
      expect(onFileText).toHaveBeenCalledWith("from-file", file);
    });
  });

  it("renders ToolLayout desktop Rail + Inspector and mobile Options BottomSheet", () => {
    const onRailChange = vi.fn();

    const { rerender } = render(
      <ToolLayout
        railItems={[
          { id: "canvas", label: "Canvas", icon: Code2 },
          { id: "preview", label: "Preview", icon: Eye },
        ]}
        activeRailId="canvas"
        onRailChange={onRailChange}
        stageSurface="checker"
        inspector={<p>Theme selector</p>}
        inspectorFooter={<button type="button">Export PNG</button>}
        onSample={vi.fn()}
      >
        <div>Stage preview</div>
      </ToolLayout>
    );

    expect(screen.getByRole("button", { name: "Canvas" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    fireEvent.click(screen.getByRole("button", { name: "Preview" }));
    expect(onRailChange).toHaveBeenCalledWith("preview");
    expect(screen.getByRole("complementary", { name: "Options" })).toHaveTextContent(
      "Theme selector"
    );

    // Switch to mobile viewport matchMedia=false
    mockMatchMedia(false);
    rerender(
      <ToolLayout
        railItems={[{ id: "canvas", label: "Canvas", icon: Code2 }]}
        activeRailId="canvas"
        onRailChange={onRailChange}
        inspector={<p>Mobile inspector content</p>}
      >
        <div>Mobile stage</div>
      </ToolLayout>
    );

    expect(screen.queryByRole("complementary", { name: "Options" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Options" }));
    expect(screen.getByRole("heading", { name: "Options" })).toBeInTheDocument();
    expect(screen.getByText("Mobile inspector content")).toBeInTheDocument();
  });

  it("renders CalcLayout with NumField validation, ResultCard, and WorkbenchStudioLayout playground console", () => {
    const onNumChange = vi.fn();
    const onRun = vi.fn();
    const onClearConsole = vi.fn();

    render(
      <div>
        <CalcLayout
          inputs={
            <NumField
              label="Base size"
              value={16}
              onChange={onNumChange}
              suffix="px"
              error="Must be positive"
            />
          }
          results={
            <ResultCard
              label="REM output"
              value="1.5rem"
              detail="24px / 16px"
              highlight
            />
          }
          onSample={vi.fn()}
          onReset={vi.fn()}
        />

        <WorkbenchStudioLayout
          tabs={[
            {
              value: "raw",
              label: "Raw",
              icon: <Braces className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />,
            },
            {
              value: "tree",
              label: "Tree",
              icon: <Layers className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />,
            },
          ]}
          activeTab="raw"
          onTabChange={vi.fn()}
          primaryAction={{ label: "Run", onClick: onRun }}
          preview={<div>Live iframe output</div>}
          consoleLogs={[
            { id: "1", level: "log", message: "hello console", timestamp: "12:00:01" },
            { id: "2", level: "error", message: "ReferenceError: x" },
          ]}
          onClearConsole={onClearConsole}
        >
          <WorkbenchPane title="Editor" badge="HTML">
            <textarea aria-label="Code editor" defaultValue="<h1>Hi</h1>" />
          </WorkbenchPane>
        </WorkbenchStudioLayout>
      </div>
    );

    expect(screen.getByLabelText("Base size")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("1.5rem")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(screen.getByText("hello console")).toBeInTheDocument();
    expect(screen.getByText("ReferenceError: x")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear console" }));
    expect(onClearConsole).toHaveBeenCalledTimes(1);
  });

  it("renders InspectorValidatorLayout, GeneratorBuilderLayout, and ReferenceDirectoryLayout", () => {
    const onGenerate = vi.fn();
    const onClearFilters = vi.fn();
    const onGroupChange = vi.fn();

    interface StatusEntry {
      code: string;
      phrase: string;
    }

    const { rerender } = render(
      <div>
        <InspectorValidatorLayout
          inputSection={<input aria-label="JWT Token" defaultValue="abc.def.ghi" />}
          validation={{ valid: true, label: "Valid signature", detail: "HS256" }}
          metrics={[{ label: "Algorithm", value: "HS256", tone: "success" }]}
          onSample={vi.fn()}
          onClear={vi.fn()}
        >
          <InspectorSection title="Payload" copyValue='{"sub":"123"}'>
            <pre>{'{"sub":"123"}'}</pre>
          </InspectorSection>
        </InspectorValidatorLayout>

        <GeneratorBuilderLayout
          controls={<p>Count: 2</p>}
          onGenerate={onGenerate}
          items={[
            { id: "1", label: "UUID #1", value: "550e8400-e29b-41d4-a716-446655440000" },
          ]}
          downloadFilename="uuids.txt"
        />

        <ReferenceDirectoryLayout<StatusEntry>
          searchQuery=""
          onSearchChange={vi.fn()}
          groups={[
            { id: "all", label: "All", count: 2 },
            { id: "2xx", label: "2xx Success", count: 1 },
          ]}
          activeGroup="all"
          onGroupChange={onGroupChange}
          totalCount={2}
          rows={[{ code: "200", phrase: "OK" }]}
          getRowKey={(r) => r.code}
          getCopyValue={(r) => `${r.code} ${r.phrase}`}
          columns={[
            { key: "code", header: "Code", render: (r) => <code>{r.code}</code> },
            { key: "phrase", header: "Phrase", render: (r) => r.phrase },
          ]}
          onClearFilters={onClearFilters}
        />
      </div>
    );

    expect(screen.getByText("Valid signature")).toBeInTheDocument();
    expect(screen.getByText("550e8400-e29b-41d4-a716-446655440000")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Regenerate" }));
    expect(onGenerate).toHaveBeenCalledTimes(1);

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("1 / 2 entries")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /2xx Success/i }));
    expect(onGroupChange).toHaveBeenCalledWith("2xx");

    rerender(
      <ReferenceDirectoryLayout<StatusEntry>
        searchQuery="missing"
        onSearchChange={vi.fn()}
        groups={[{ id: "all", label: "All", count: 2 }]}
        activeGroup="all"
        onGroupChange={onGroupChange}
        rows={[]}
        getRowKey={(r) => r.code}
        onClearFilters={onClearFilters}
      />
    );

    expect(screen.getByText("No entries match “missing”")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
  });
});
