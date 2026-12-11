import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(process.cwd(), "test-results/qa-screenshots");

function ensureScreenshotDir() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

test.describe("Phase 4 Parity, Responsive, Zero-Upload & Offline QA", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://pagead2.googlesyndication.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript", body: "" })
    );
  });

  test("crawls all core routes and all 134 tool routes with zero errors or crash fallbacks", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width !== 1440, "Desktop full 134-route crawl");
    test.setTimeout(180_000);

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(`${page.url()}: ${msg.text()}`);
    });
    page.on("pageerror", (err) => pageErrors.push(`${page.url()}: ${err.message}`));

    const coreRoutes: Array<{ path: string; expectedHeading: RegExp }> = [
      { path: "/", expectedHeading: /^Local tools for files, data & code$/ },
      { path: "/developer/", expectedHeading: /^Developer tools$/ },
      { path: "/favorites/", expectedHeading: /^Favorites$/ },
      { path: "/recent/", expectedHeading: /^Recent$/ },
      { path: "/settings/", expectedHeading: /^Settings$/ },
      { path: "/privacy/", expectedHeading: /^Your files stay here\.?$/i },
      { path: "/contact/", expectedHeading: /^Contact/i },
    ];

    for (const route of coreRoutes) {
      const response = await page.goto(route.path, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `${route.path} HTTP status`).toBe(200);
      await expect(page.locator("h1").first()).toHaveText(route.expectedHeading);
    }

    // Collect every single registered Developer Hub link directly from /developer/
    await page.goto("/developer/", { waitUntil: "networkidle" });
    const tools = await page
      .getByTestId("category-tools-grid")
      .locator("h3 a")
      .evaluateAll((anchors) =>
        anchors.map((a) => {
          const card = a.closest("[data-cat]");
          return {
            href: a.getAttribute("href") ?? "",
            name: (a.textContent ?? "").trim(),
            primaryCategory: card?.getAttribute("data-cat") ?? "",
          };
        })
      );

    expect(tools).toHaveLength(134);

    let realEngineCount = 0;
    let comingSoonCount = 0;

    for (const item of tools) {
      const resp = await page.goto(item.href, { waitUntil: "domcontentloaded" });
      expect(resp?.status(), `${item.href} HTTP status`).toBe(200);

      const h1 = page.locator("#main-content h1").first();
      await expect(h1, `${item.href} h1`).toHaveText(item.name);

      // Primary category tint attribute present on ToolShell container
      const themedShell = page.locator(`#main-content > div[data-cat="${item.primaryCategory}"]`);
      await expect(themedShell, `${item.href} primary [data-cat]`).toBeVisible();

      // Wait until Suspense finishes resolving the lazy engine (Loading tool… disappears)
      await expect(
        page.locator("#main-content").getByText("Loading tool…")
      ).toBeHidden({ timeout: 10_000 });

      const crashAlert = page.locator("#main-content [role='alert']", {
        hasText: /Workspace error|Tool not found/,
      });
      await expect(crashAlert, `${item.href} ErrorBoundary`).toHaveCount(0);

      const isPlaceholder = await page
        .locator("#main-content")
        .getByText("Coming soon · Phase 3 Engine", { exact: true })
        .first()
        .isVisible();
      if (isPlaceholder) {
        comingSoonCount += 1;
      } else {
        realEngineCount += 1;
      }
    }

    expect(consoleErrors, "Console errors during crawl").toEqual([]);
    expect(pageErrors, "Uncaught page errors during crawl").toEqual([]);
    expect(comingSoonCount).toBe(0);
    expect(realEngineCount).toBe(134);
    console.log(
      `[Phase 4 Crawl] Audited 134 Developer Hub routes: ${realEngineCount} live interactive engines, ${comingSoonCount} ComingSoonEngine placeholders, 0 console errors, 0 page errors.`
    );
    test.info().annotations.push({
      type: "tool-engine-coverage",
      description: `${realEngineCount} real interactive tools / ${comingSoonCount} ComingSoonEngine placeholders (out of 134 developer tools)`,
    });
  });

  test("checks responsive geometry, dark/light tokens, zero overflow, and captures screenshots", async ({
    page,
    viewport,
  }) => {
    ensureScreenshotDir();
    const width = viewport?.width ?? 1440;
    const tag = width >= 1440 ? "desktop-1440" : width >= 768 ? "tablet-768" : "mobile-390";

    const checkOverflow = async (label: string) => {
      const delta = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(delta, `Horizontal overflow on ${label} (${tag})`).toBeLessThanOrEqual(0);
    };

    // Light mode /developer/
    await page.goto("/developer/", { waitUntil: "networkidle" });
    await checkOverflow("/developer/ light");

    // Check desktop / tablet / mobile hero sizing and check horizontal overflow inside hero card too
    const heroBox = await page.locator("section[aria-label='Developer tools']").boundingBox();
    const heroH1Box = await page.locator("h1").first().boundingBox();
    expect(heroBox).not.toBeNull();
    expect(heroH1Box).not.toBeNull();
    if (heroBox && heroH1Box) {
      expect(heroH1Box.x + heroH1Box.width).toBeLessThanOrEqual(heroBox.x + heroBox.width + 1);
    }
    const heroFontSize = await page
      .locator("h1")
      .first()
      .evaluate((el) => getComputedStyle(el).fontSize);
    expect(heroFontSize).toBe(width >= 768 ? "34px" : "28px");

    // Verify Featured cards also never clip horizontally on tablet/desktop/mobile
    const featuredCardsClipped = await page
      .locator('section[aria-labelledby="cat-featured-heading"] h3')
      .evaluateAll((els) =>
        els.some((el) => {
          const rect = el.getBoundingClientRect();
          const card = el.closest(".studio-card-interactive")?.getBoundingClientRect();
          return card ? rect.right > card.right + 1 : false;
        })
      );
    expect(featuredCardsClipped, `Featured card heading clipped (${tag})`).toBe(false);

    if (width >= 1440) {
      await expect(page.getByTestId("category-tools-grid")).toHaveCSS(
        "grid-template-columns",
        /^\d+(?:\.\d+)?px \d+(?:\.\d+)?px \d+(?:\.\d+)?px$/
      );
      const featuredHeading = page.getByRole("heading", { name: "Featured" });
      await expect(featuredHeading).toBeVisible();
      const featuredGridCols = await page
        .locator('section[aria-labelledby="cat-featured-heading"] > div.grid')
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
      expect(featuredGridCols).toBe(3);

      const popularCards = await page
        .locator('section[aria-labelledby="cat-popular-heading"] > div.grid > div')
        .count();
      expect(popularCards).toBe(8);
    }

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `developer-${tag}-light.png`),
      fullPage: false,
    });

    // Switch to Dark mode via /settings/ and capture Dark screenshots
    await page.goto("/settings/", { waitUntil: "networkidle" });
    await checkOverflow("/settings/ light");
    await page.getByRole("radio", { name: /DARK/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.goto("/developer/", { waitUntil: "networkidle" });
    await checkOverflow("/developer/ dark");
    const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(darkBg).toBe("rgb(23, 20, 18)");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `developer-${tag}-dark.png`),
      fullPage: false,
    });

    // Representative live Batch 3.1 tool archetypes in dark and light
    for (const toolPath of [
      "/tools/json-studio/",
      "/tools/json-path/",
      "/tools/yaml-formatter/",
      "/tools/xml-validator/",
    ]) {
      await page.goto(toolPath, { waitUntil: "networkidle" });
      await checkOverflow(`${toolPath} dark`);
    }

    await page.goto("/tools/json-studio/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(
      page.getByRole("textbox", { name: "Formatted JSON Output", exact: true })
    ).toHaveValue(/getthisshitdone-api/);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `json-studio-${tag}-dark.png`),
      fullPage: false,
    });

    // Reset back to LIGHT
    await page.goto("/settings/", { waitUntil: "networkidle" });
    await page.getByRole("radio", { name: /LIGHT/i }).click();
  });

  test("enforces zero outbound network calls during local execution & verifies keyboard navigation", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width !== 1440, "Desktop network & keyboard audit");

    const externalOrMutatingRequests: string[] = [];
    page.on("request", (req) => {
      const url = new URL(req.url());
      if (
        url.hostname !== "127.0.0.1" &&
        url.hostname !== "localhost" &&
        !(url.hostname === "pagead2.googlesyndication.com" && req.method() === "GET")
      ) {
        externalOrMutatingRequests.push(`EXTERNAL: ${req.method()} ${req.url()}`);
      }
      if (req.method() !== "GET" && req.method() !== "HEAD") {
        externalOrMutatingRequests.push(`METHOD: ${req.method()} ${req.url()}`);
      }
    });

    // 1. Keyboard `/` search filter on /developer/ (after client hydration)
    await page.goto("/developer/", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: "Browse categories" })).toBeEnabled();
    await page.keyboard.press("/");
    const catSearch = page.locator("#cat-search");
    await expect(catSearch).toBeFocused();
    await page.keyboard.type("json path");
    await expect(
      page.getByTestId("category-tools-grid").getByRole("link", { name: "JSONPath Tester" })
    ).toBeVisible();

    // 2. Keyboard Cmd/Ctrl+K Command Palette -> ArrowDown -> Enter
    await page.keyboard.press("Control+k");
    const paletteInput = page.getByRole("combobox", {
      name: "Search tools, categories, recent files",
    });
    await expect(paletteInput).toBeFocused();
    await paletteInput.fill("yaml");
    await expect(page.getByRole("option", { name: /YAML Formatter/i })).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(paletteInput).toBeHidden();

    // 3. Keyboard Tab navigation & Shift+? Shortcuts Modal -> Escape (outside text input)
    await catSearch.blur();
    await page.keyboard.press("Tab");
    const focusedTag = await page.evaluate(() => document.activeElement?.tagName ?? "");
    expect(["A", "BUTTON", "INPUT"]).toContain(focusedTag);

    await page.keyboard.press("Shift+?");
    const shortcutsTitle = page.getByRole("heading", { name: "Keyboard shortcuts" });
    await expect(shortcutsTitle).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(shortcutsTitle).toBeHidden();

    // 4. Local file drop + JSON Studio multi-tab + >100KB worker execution -> zero uploads
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator('.dropzone input[type="file"]').setInputFiles({
      name: "local-secrets.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"token":"should-never-upload","ok":true}', "utf-8"),
    });
    await page.getByRole("button", { name: "Open in JSON Studio" }).click();
    await expect(page).toHaveURL(/\/tools\/json-studio\/$/);
    await expect(
      page.getByRole("textbox", { name: "Formatted JSON Output", exact: true })
    ).toHaveValue(/should-never-upload/);

    await page.getByRole("radio", { name: "Schema" }).click();
    await page.getByRole("radio", { name: "YAML" }).click();
    await page.getByRole("radio", { name: "Raw" }).click();

    const bigPayload = JSON.stringify({
      items: Array.from({ length: 2800 }, (_, i) => ({
        id: i,
        note: `offline-zero-upload-check-${i}-padding`,
      })),
    });
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill(bigPayload);
    await expect(
      page.getByRole("textbox", { name: "Formatted JSON Output", exact: true })
    ).toHaveValue(/offline-zero-upload-check-2799/);

    // 5. Execute YAML Formatter and XML Validator cleanly
    await page.goto("/tools/yaml-formatter/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Sample" }).click();
    await page.goto("/tools/xml-validator/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Sample" }).click();

    expect(externalOrMutatingRequests).toEqual([]);
  });

  test("verifies Service Worker /sw.js registers, controls routes, and executes tools offline", async ({
    browser,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width !== 1440, "Desktop offline PWA audit");

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/developer/", { waitUntil: "networkidle" });
    const swActive = await page.evaluate(async () => {
      if (!("serviceWorker" in navigator)) return false;
      const reg = await navigator.serviceWorker.ready;
      return Boolean(reg.active);
    });
    expect(swActive, "Service worker /sw.js must be registered and active").toBe(true);

    // Visit a tool route once so static chunks & RSC payload are runtime-cached before going offline
    await page.goto("/tools/json-studio/", { waitUntil: "networkidle" });
    const hasController = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    if (!hasController) {
      await page.reload({ waitUntil: "networkidle" });
    }

    // Drop network completely offline and verify cached app + offline computation work cleanly
    await context.setOffline(true);

    await page.goto("/developer/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1").first()).toHaveText("Developer tools");

    await page.goto("/tools/json-studio/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1").first()).toHaveText("JSON Studio");
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(
      page.getByRole("textbox", { name: "Formatted JSON Output", exact: true })
    ).toHaveValue(/getthisshitdone-api/);

    await context.setOffline(false);
    await context.close();
    expect(errors).toEqual([]);
  });
});
