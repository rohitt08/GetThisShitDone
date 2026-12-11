import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DocumentGeneratorEngine from "@frontend/tools/DocumentGeneratorEngine";
import { ContactClient } from "@frontend/pages/ContactClient";
import { PrivacyClient } from "@frontend/pages/PrivacyClient";
import { SettingsClient } from "@frontend/pages/SettingsClient";
import { CommandPalette } from "@frontend/layout/CommandPalette";
import { DirectoryList } from "@frontend/layout/NavDrawer";
import { ToolShell } from "@frontend/workspace";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import { uiActions } from "@frontend/hooks/useUi";
import { getTool } from "@backend/catalog";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

describe("Navigation, Document INR PDF export, CommandPalette & Object URLs", () => {
  afterEach(() => {
    act(() => {
      uiActions.closePalette();
    });
    vi.restoreAllMocks();
  });

  it("unmounts CommandPalette when closed and renders ARIA groups when open", async () => {
    const { container, unmount } = render(<CommandPalette />);
    expect(container).toBeEmptyDOMElement();

    await act(async () => {
      uiActions.openPalette();
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(screen.getByRole("combobox", { name: "Search tools, categories, recent files" })).toBeInTheDocument();
      expect(screen.getAllByRole("group").length).toBeGreaterThan(0);
    });
    unmount();
  });

  it("routes ToolShell breadcrumbs, back button, and related footer to the tool's own category", () => {
    const imgTool = getTool("image-compress")!;
    render(
      <ToolShell tool={imgTool}>
        <div>Workspace</div>
      </ToolShell>
    );

    const backLink = screen.getByRole("link", { name: "Back to Image tools" });
    expect(backLink).toHaveAttribute("href", expect.stringMatching(/^\/images\/?$/));

    const crumbLink = screen.getByRole("link", { name: "Images" });
    expect(crumbLink).toHaveAttribute("href", expect.stringMatching(/^\/images\/?$/));

    fireEvent.click(screen.getByRole("button", { name: /Related/i }));
    expect(screen.getByRole("link", { name: "All Images tools →" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/images\/?$/)
    );
  });

  it("exports DocumentGeneratorEngine PDF cleanly when INR ₹ currency is selected", async () => {
    const createUrlSpy = vi.fn(() => "blob:invoice-pdf");
    const revokeSpy = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { value: createUrlSpy, configurable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: revokeSpy, configurable: true });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    const tool = getTool("invoice-generator")!;
    render(<DocumentGeneratorEngine tool={tool} />);

    fireEvent.change(screen.getByLabelText("Currency"), { target: { value: "₹" } });
    fireEvent.click(screen.getByRole("button", { name: /Download PDF/i }));

    await vi.waitFor(() => {
      expect(createUrlSpy).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("revokes previous and unmounted Blob Object URLs in useObjectUrl", () => {
    const revokeSpy = vi.fn();
    Object.defineProperty(URL, "revokeObjectURL", { value: revokeSpy, configurable: true });

    const { result, unmount } = renderHook(() => useObjectUrl());
    act(() => {
      result.current.setUrl("blob:one");
    });
    act(() => {
      result.current.setUrl("blob:two");
    });
    expect(revokeSpy).toHaveBeenCalledWith("blob:one");

    unmount();
    expect(revokeSpy).toHaveBeenCalledWith("blob:two");
  });

  it("renders configured contact email in ContactClient without stale GitHub links", () => {
    render(<ContactClient />);
    expect(screen.getByText("hello@getthisshitdone.com")).toBeInTheDocument();

    const emailLink = screen.getByRole("link", { name: "Send Email" });
    expect(emailLink).toHaveAttribute(
      "href",
      "mailto:hello@getthisshitdone.com?subject=GetThisShitDone%20Feedback"
    );

    expect(
      screen.getByRole("link", { name: "Email bug report →" })
    ).toHaveAttribute(
      "href",
      "mailto:hello@getthisshitdone.com?subject=GetThisShitDone%20Bug%20Report"
    );
  });

  it("renders Career in DirectoryList with count 1 and working expand/collapse arrow", async () => {
    render(<DirectoryList />);
    const careerLink = screen.getByRole("link", { name: /Career/i });
    expect(careerLink).toHaveTextContent("1");

    const expandBtn = screen.getByRole("button", { name: "Expand Career tools" });
    expect(expandBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(expandBtn);

    const collapseBtn = screen.getByRole("button", { name: "Collapse Career tools" });
    expect(collapseBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "ATS Keyword Matcher" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/career\/?\?tab=ats$/)
    );
    expect(screen.getByRole("link", { name: "Offer & Comp Breakdown" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/career\/?\?tab=comp$/)
    );
    expect(screen.getByRole("link", { name: "LinkedIn & Bio Polisher" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/career\/?\?tab=bio$/)
    );
    expect(screen.getByRole("link", { name: "All 1 →" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/career\/?$/)
    );

    fireEvent.click(collapseBtn);
    expect(screen.getByRole("button", { name: "Expand Career tools" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });

  it("renders upgraded PrivacyClient capability checks and SettingsClient rows", async () => {
    const { unmount } = render(<PrivacyClient />);
    expect(
      screen.getByRole("heading", { level: 1, name: /Your files/i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Web Workers")).toBeInTheDocument();
      expect(screen.getByText("Web Crypto")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Erase local data/i })).toBeInTheDocument();
    });
    unmount();

    render(<SettingsClient />);
    expect(screen.getByRole("radio", { name: /LIGHT/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /DARK/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /SYSTEM/i })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Shell Language" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Keep navigation directory comfortable" })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Erase all local data/i })).toBeInTheDocument();
    });
  });
});
