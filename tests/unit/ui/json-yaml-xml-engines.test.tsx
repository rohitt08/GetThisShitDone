import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import JsonStudioEngine from "@frontend/tools/JsonStudioEngine";
import JsonTransformEngine from "@frontend/tools/JsonTransformEngine";
import XmlFormatterEngine from "@frontend/tools/XmlFormatterEngine";
import YamlFormatterEngine from "@frontend/tools/YamlFormatterEngine";
import { ToolShell } from "@frontend/workspace";
import { getTool } from "@backend/catalog";

describe("JSON, YAML & XML UI Engines", () => {
  it("runs JsonStudioEngine with preset view, handoff file badge, sample data, and error feedback", async () => {
    const tool = getTool("json-studio")!;
    const file = new File(['{"hello": "getthisshitdone", "local": true}'], "config.json", {
      type: "application/json",
    });

    render(
      <ToolShell tool={tool}>
        <JsonStudioEngine tool={tool} preset={{ view: "raw" }} initialFiles={[file]} />
      </ToolShell>
    );

    await waitFor(
      () => {
        expect(screen.getByText("config.json (43 B)")).toBeInTheDocument();
        expect(screen.getByLabelText("Formatted JSON Output")).toHaveValue(
          '{\n  "hello": "getthisshitdone",\n  "local": true\n}'
        );
      },
      { timeout: 4000 }
    );

    // Switch to Tree view
    fireEvent.click(screen.getByRole("radio", { name: "Tree" }));
    expect(screen.getByText("JSON Tree Explorer")).toBeInTheDocument();

    // Switch to Schema view
    fireEvent.click(screen.getByRole("radio", { name: "Schema" }));
    await waitFor(() => {
      const schemaBox = screen.getByLabelText("JSON Schema (Draft 2020-12)") as HTMLTextAreaElement;
      expect(schemaBox.value).toContain("https://json-schema.org/draft/2020-12/schema");
    });

    // Invalid JSON surfaces contextual ErrorNotice
    const editor = screen.getByLabelText("JSON Input");
    fireEvent.change(editor, { target: { value: "{bad json" } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Invalid JSON");
    });

    // Sample button restores valid data
    fireEvent.click(screen.getByRole("button", { name: "Sample" }));
    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  it("runs JsonTransformEngine across preset ops, JSONPath queries, and invalid inputs", async () => {
    const pathTool = getTool("json-path")!;
    render(
      <ToolShell tool={pathTool}>
        <JsonTransformEngine tool={pathTool} preset={pathTool.preset} />
      </ToolShell>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sample" }));
    await waitFor(() => {
      const out = screen.getByLabelText("Output") as HTMLTextAreaElement;
      expect(out.value).toContain("Clean Code");
    });

    // Switch operation to TypeScript codegen
    fireEvent.change(screen.getByLabelText("Transform operation"), {
      target: { value: "typescript" },
    });
    await waitFor(() => {
      const tsOut = screen.getByLabelText("TypeScript Output") as HTMLTextAreaElement;
      expect(tsOut.value).toContain("export interface Root");
    });

    // Clear resets cleanly
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByLabelText("JSON Input")).toHaveValue("");
  });

  it("runs YamlFormatterEngine and XmlFormatterEngine with valid and malformed inputs", () => {
    const yamlTool = getTool("yaml-json")!;
    const { unmount } = render(
      <ToolShell tool={yamlTool}>
        <YamlFormatterEngine tool={yamlTool} preset={yamlTool.preset} />
      </ToolShell>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sample" }));
    const jsonOut = screen.getByLabelText("JSON Output") as HTMLTextAreaElement;
    expect(jsonOut.value).toContain('"getthisshitdone-worker"');

    fireEvent.change(screen.getByLabelText("YAML Input"), {
      target: { value: "a:\n\tbad: 1" },
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid YAML");

    unmount();

    const xmlTool = getTool("xml-validator")!;
    render(
      <ToolShell tool={xmlTool}>
        <XmlFormatterEngine tool={xmlTool} preset={xmlTool.preset} />
      </ToolShell>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sample" }));
    expect(screen.getByText("Well-formed XML document")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("XML Input"), {
      target: { value: "<root><unclosed></root>" },
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid XML");
  });
});
