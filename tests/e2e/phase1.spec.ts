import { expect, test } from "@playwright/test";

test.describe("Phase 1 design tokens and responsive app shell", () => {
  test("verifies light/dark CSS tokens and developer category tint", async ({ page }) => {
    await page.goto("/developer/");

    const lightTokens = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      const devScope = document.querySelector('[data-cat="developer"]');
      const devStyle = devScope ? getComputedStyle(devScope) : null;
      return {
        paper: root.getPropertyValue("--paper").trim(),
        cat: devStyle?.getPropertyValue("--cat").trim() ?? "",
      };
    });

    expect(lightTokens.paper).toBe("#f7f5f0");
    expect(lightTokens.cat).toBe("#d2c9f0");

    const lightBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );
    expect(lightBg).toBe("rgb(247, 245, 240)");

    const devBg = await page.evaluate(() => {
      const el = document.createElement("div");
      el.setAttribute("data-cat", "developer");
      el.style.backgroundColor = "var(--cat)";
      document.body.appendChild(el);
      const color = getComputedStyle(el).backgroundColor;
      el.remove();
      return color;
    });
    expect(devBg).toBe("rgb(210, 201, 240)");

    // Switch to dark mode via /settings/ and verify persistence across reload
    await page.goto("/settings/");
    await page.getByRole("radio", { name: /DARK/i }).click();
    const darkBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );
    expect(darkBg).toBe("rgb(22, 21, 19)");

    await page.reload();
    const persistedDarkBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );
    expect(persistedDarkBg).toBe("rgb(22, 21, 19)");

    await page.getByRole("radio", { name: /LIGHT/i }).click();
  });

  test("verifies zero horizontal overflow and keyboard palette/shortcuts modals", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/developer/");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);

    // Open and navigate CommandPalette via keyboard
    await page.keyboard.press("Control+k");
    const searchInput = page.getByRole("combobox", {
      name: "Search tools, categories, recent files",
    });
    await expect(searchInput).toBeVisible();
    await searchInput.fill("base64");
    await expect(page.getByRole("option", { name: /Base64 Encoder/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(searchInput).toBeHidden();

    // Open and close ShortcutsModal via keyboard
    await page.keyboard.press("Shift+?");
    const shortcutsHeading = page.getByRole("heading", { name: "Keyboard shortcuts" });
    await expect(shortcutsHeading).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(shortcutsHeading).toBeHidden();

    expect(errors).toEqual([]);
  });

  test("persists desktop 248px -> 64px sidebar collapse across reload", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width < 768, "Desktop/tablet sidebar test only");

    await page.goto("/developer/");
    const sidebar = page.getByRole("complementary", { name: "Primary sidebar" });
    await expect(sidebar).toBeVisible();
    await expect(sidebar).toHaveCSS("width", "248px");

    await page.getByRole("button", { name: "Collapse sidebar" }).click();
    await expect(sidebar).toHaveAttribute("data-collapsed", "true");
    await expect(sidebar).toHaveCSS("width", "64px");

    await page.reload();
    await expect(sidebar).toHaveAttribute("data-collapsed", "true");
    await expect(sidebar).toHaveCSS("width", "64px");
  });

  test("renders MobileBottomNav and Browse BottomSheet cleanly on 390px mobile", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width >= 768, "Mobile navigation test only");

    await page.goto("/developer/");
    const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(mobileNav).toBeVisible();

    await mobileNav.getByRole("button", { name: "Browse" }).click();
    await expect(page.getByRole("heading", { name: "Browse categories" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("heading", { name: "Browse categories" })).toBeHidden();
  });
});
