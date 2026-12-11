import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "@frontend/components/CopyButton";
import { ErrorNotice } from "@frontend/components/ErrorNotice";
import { Field, Input } from "@frontend/components/Input";
import { BottomSheet, ConfirmDialog, Dialog } from "@frontend/components/Popover";
import { Checkbox, Chip, SegmentedControl, Switch } from "@frontend/components/Toggle";
import { Toaster, clearToasts } from "@frontend/components/Toaster";

describe("Phase 1 UI primitives", () => {
  beforeEach(() => {
    clearToasts();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("exposes accessible roles for Switch, Checkbox, SegmentedControl, and Chip", () => {
    const onSwitch = vi.fn();
    const onCheck = vi.fn();
    const onSegment = vi.fn();
    const onChip = vi.fn();

    render(
      <div>
        <Switch checked={true} onCheckedChange={onSwitch} label="Sort keys" />
        <Checkbox checked={false} onCheckedChange={onCheck} label="Keep whitespace" />
        <SegmentedControl
          aria-label="Theme mode"
          value="light"
          onChange={onSegment}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
        <Chip active={true} onClick={onChip}>
          JSON
        </Chip>
      </div>
    );

    const switchBtn = screen.getByRole("switch", { name: "Sort keys" });
    expect(switchBtn).toHaveAttribute("aria-checked", "true");
    fireEvent.click(switchBtn);
    expect(onSwitch).toHaveBeenCalledWith(false);

    const checkboxBtn = screen.getByRole("checkbox", { name: "Keep whitespace" });
    expect(checkboxBtn).toHaveAttribute("aria-checked", "false");
    fireEvent.click(checkboxBtn);
    expect(onCheck).toHaveBeenCalledWith(true);

    const lightRadio = screen.getByRole("radio", { name: "Light" });
    const darkRadio = screen.getByRole("radio", { name: "Dark" });
    expect(lightRadio).toHaveAttribute("aria-checked", "true");
    expect(darkRadio).toHaveAttribute("aria-checked", "false");
    fireEvent.click(darkRadio);
    expect(onSegment).toHaveBeenCalledWith("dark");

    const chipBtn = screen.getByRole("button", { name: "JSON" });
    expect(chipBtn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(chipBtn);
    expect(onChip).toHaveBeenCalledTimes(1);
  });

  it("wires aria-invalid and role=alert in Field and ErrorNotice", () => {
    const onRetry = vi.fn();
    const onDismiss = vi.fn();

    render(
      <div>
        <Field label="Pattern" error="Unclosed character class">
          {(props) => <Input {...props} defaultValue="[abc" />}
        </Field>
        <ErrorNotice
          title="Invalid JSON"
          reason="Unexpected token }"
          action="Remove the trailing comma."
          line={4}
          column={2}
          onRetry={onRetry}
          onDismiss={onDismiss}
        />
      </div>
    );

    const input = screen.getByLabelText("Pattern");
    expect(input).toHaveAttribute("aria-invalid", "true");

    const alerts = screen.getAllByRole("alert");
    expect(alerts).toHaveLength(2);
    expect(alerts[0]).toHaveTextContent("Unclosed character class");
    expect(alerts[1]).toHaveTextContent("Invalid JSON");
    expect(alerts[1]).toHaveTextContent("Line 4, Col 2");

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss error" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("falls back to execCommand copy in CopyButton and triggers a toast", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    });
    const execMock = vi.fn(() => true);
    Object.defineProperty(document, "execCommand", {
      value: execMock,
      configurable: true,
    });

    render(
      <div>
        <CopyButton value="hello-world" />
        <Toaster />
      </div>
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy" }));

    await waitFor(() => {
      expect(execMock).toHaveBeenCalledWith("copy");
      expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("Copied to clipboard");
    });
  });

  it("dismisses Dialog, ConfirmDialog, and BottomSheet via Escape key", () => {
    const closeDialog = vi.fn();
    const closeConfirm = vi.fn();
    const onConfirm = vi.fn();
    const closeSheet = vi.fn();

    render(
      <div>
        <Dialog open={true} onClose={closeDialog} title="Sample modal">
          <p>Modal body</p>
        </Dialog>
        <ConfirmDialog
          open={true}
          onClose={closeConfirm}
          onConfirm={onConfirm}
          title="Delete item?"
          description="Cannot be undone."
        />
        <BottomSheet open={true} onClose={closeSheet} title="Mobile sheet">
          <p>Sheet content</p>
        </BottomSheet>
      </div>
    );

    fireEvent.keyDown(window, { key: "Escape" });

    expect(closeDialog).toHaveBeenCalledTimes(1);
    expect(closeConfirm).toHaveBeenCalledTimes(1);
    expect(closeSheet).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
