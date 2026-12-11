import { expect, test } from "@playwright/test";

test.describe("Phase 1 design tokens and responsive app shell", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://pagead2.googlesyndication.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript", body: "" })
    );
  });

  test("verifies light/dark 60-30-10 CSS tokens and surfaces", async ({ page }) => {
    await page.goto("/developer/");

    const lightTokens = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      return {
        paper: root.getPropertyValue("--paper").trim().toUpperCase(),
        surface: root.getPropertyValue("--surface").trim().toUpperCase(),
        accent: root.getPropertyValue("--accent").trim().toUpperCase(),
      };
    });

    expect(lightTokens.paper).toBe("#F5F2EB");
    expect(lightTokens.surface).toBe("#EAE4D7");
    expect(lightTokens.accent).toBe("#EA580C");

    const lightBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );
    expect(lightBg).toBe("rgb(245, 242, 235)");

    const surfaceBg = await page.evaluate(() => {
      const el = document.createElement("div");
      el.className = "studio-card";
      document.body.appendChild(el);
      const color = getComputedStyle(el).backgroundColor;
      el.remove();
      return color;
    });
    expect(surfaceBg).toBe("rgb(234, 228, 215)");

    // Switch to dark mode via /settings/ and verify persistence across reload
    await page.goto("/settings/");
    await page.getByRole("radio", { name: /DARK/i }).click();
    const darkBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );
    expect(darkBg).toBe("rgb(23, 20, 18)");

    await page.reload();
    const persistedDarkBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );
    expect(persistedDarkBg).toBe("rgb(23, 20, 18)");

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

  test("persists navigation density toggle across reload and opens desktop directory drawer", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width < 768, "Desktop/tablet header & drawer test only");

    await page.goto("/developer/");
    await page.getByRole("button", { name: "Browse categories" }).click();
    const drawer = page.getByRole("dialog", { name: "Browse categories" });
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: "Expand Career tools" }).click();
    await expect(drawer.getByRole("link", { name: "ATS Keyword Matcher" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();

    await page.goto("/settings/");
    const densitySwitch = page.getByRole("switch", {
      name: "Keep navigation directory comfortable",
    });
    await expect(densitySwitch).toHaveAttribute("aria-checked", "true");
    await densitySwitch.click();
    await expect(densitySwitch).toHaveAttribute("aria-checked", "false");

    await page.reload();
    await expect(
      page.getByRole("switch", { name: "Keep navigation directory comfortable" })
    ).toHaveAttribute("aria-checked", "false");
    await page
      .getByRole("switch", { name: "Keep navigation directory comfortable" })
      .click();
  });

  test("renders TopNav and Browse drawer cleanly on 390px mobile", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width >= 768, "Mobile navigation test only");

    await page.goto("/developer/");
    const browseBtn = page.getByRole("button", { name: "Browse categories" });
    await expect(browseBtn).toBeVisible();

    await browseBtn.click();
    await expect(page.getByRole("heading", { name: "Browse categories" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("heading", { name: "Browse categories" })).toBeHidden();
  });
});
