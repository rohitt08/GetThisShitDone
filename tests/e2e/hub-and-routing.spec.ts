import { expect, test } from "@playwright/test";

test.describe("Phase 2 Developer Hub, Registry, Routing & Persistence", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://pagead2.googlesyndication.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript", body: "" })
    );
  });

  test("renders 134 developer tools, filters live by search and type, sorts, and favorites", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/developer/");

    const grid = page.getByTestId("category-tools-grid");
    await expect(grid.locator("h3")).toHaveCount(134);
    await expect(page.getByRole("heading", { name: "Featured" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Popular" })).toBeVisible();

    // Typing "jwt" hides Featured/Popular and filters immediately
    const search = page.locator("#cat-search");
    await search.fill("jwt");
    await expect(page.getByRole("heading", { name: "Featured" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "Popular" })).toBeHidden();
    await expect(grid.locator("h3")).toHaveCount(3);
    await expect(grid.getByRole("link", { name: "JWT Decoder" })).toBeVisible();
    await expect(grid.getByRole("link", { name: "JWT Generator / Signer" })).toBeVisible();

    await page.getByRole("button", { name: "Clear filter" }).click();
    await expect(grid.locator("h3")).toHaveCount(134);

    // Filter by "Works with JSON" -> 17 cards, click again -> 134 cards
    const jsonChip = page.getByRole("button", { name: /Works with JSON/i });
    await jsonChip.click();
    await expect(grid.locator("h3")).toHaveCount(17);
    await jsonChip.click();
    await expect(grid.locator("h3")).toHaveCount(134);

    // Sort A-Z puts 2FA Code Generator or 8px Grid Calculator first cleanly
    await page.getByRole("button", { name: "A–Z" }).click();
    const firstSortedTitle = await grid.locator("h3").first().innerText();
    expect(firstSortedTitle).toBe("2FA Code Generator (TOTP)");

    // Favorite Regex Tester and verify persistence on /favorites/
    const favBtn = page.getByRole("button", { name: "Favorite Regex Tester" }).first();
    await favBtn.click();
    await page.goto("/favorites/");
    const mainFavLink = page.locator("#main-content").getByRole("link", { name: "Regex Tester" });
    await expect(mainFavLink).toBeVisible();

    // Click into tool route and verify recents + primary category tint + zero errors
    await mainFavLink.click();
    await expect(page).toHaveURL(/\/tools\/regex-tester\/$/);
    await expect(page.locator("h1")).toHaveText("Regex Tester");
    await expect.poll(async () => {
      return page.evaluate(
        () =>
          new Promise<boolean>((resolve) => {
            const req = indexedDB.open("getthisshitdone-local", 3);
            req.onerror = () => resolve(false);
            req.onsuccess = () => {
              try {
                const tx = req.result.transaction("recents", "readonly");
                const getReq = tx.objectStore("recents").get("regex-tester");
                getReq.onsuccess = () => resolve(Boolean(getReq.result));
                getReq.onerror = () => resolve(false);
              } catch {
                resolve(false);
              }
            };
          })
      );
    }).toBe(true);

    await page.goto("/recent/");
    await expect(page.locator("#main-content").getByRole("link", { name: "Regex Tester" })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("drops a .json file on Home and hands off into /tools/json-studio/", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");
    const fileInput = page.locator('.dropzone input[type="file"]');
    await fileInput.setInputFiles({
      name: "config.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"hello": "getthisshitdone", "local": true}', "utf-8"),
    });

    await expect(page.getByText("config.json")).toBeVisible();
    await expect(page.getByText("JSON · JSON")).toBeVisible();

    await page.getByRole("button", { name: "Open in JSON Studio" }).click();
    await expect(page).toHaveURL(/\/tools\/json-studio\/$/);
    await expect(page.locator("h1")).toHaveText("JSON Studio");
    await expect(page.getByText("config.json (43 B)")).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("verifies utility pages and cross-listed tool category routes return 200 with zero errors", async ({
    page,
    viewport,
  }) => {
    // Run full multi-route check on desktop project to avoid 3x redundancy
    test.skip(!viewport || viewport.width !== 1440, "Desktop route audit");

    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    const coreRoutes = [
      "/",
      "/developer/",
      "/favorites/",
      "/recent/",
      "/settings/",
      "/about/",
      "/privacy/",
      "/terms/",
      "/contact/",
      "/sitemap.xml",
    ];
    for (const route of coreRoutes) {
      const resp = await page.request.get(route);
      expect(resp.status(), `Route ${route} should return 200`).toBe(200);
    }

    // Extract all 134 tool slugs from /developer/ and verify every single route loads cleanly
    await page.goto("/developer/");
    const hrefs = await page
      .getByTestId("category-tools-grid")
      .locator("h3 a")
      .evaluateAll((els) => els.map((a) => a.getAttribute("href") ?? ""));
    expect(hrefs).toHaveLength(134);

    // Check HTTP 200 for all 134 static routes and mount-test representative routes across all categories
    for (const href of hrefs) {
      const res = await page.request.get(href);
      expect(res.status(), `Tool route ${href} should return 200`).toBe(200);
    }

    const representativeRoutes = [
      "/tools/regex-tester/",
      "/tools/json-studio/",
      "/tools/color-tools/",
      "/tools/totp-generator/",
      "/tools/hex-viewer/",
      "/tools/html-to-pdf/",
      "/tools/favicon-generator/",
      "/tools/og-image-maker/",
      "/tools/unix-timestamp/",
      "/tools/camel-case/",
    ];
    for (const route of representativeRoutes) {
      await page.goto(route);
      await expect(page.locator("h1")).not.toBeEmpty();
    }

    expect(errors).toEqual([]);
  });
});
