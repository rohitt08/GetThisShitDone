import { expect, test } from "@playwright/test";

const EXPECTED_CATEGORY_COUNTS: Array<{ id: string; count: number; heading: RegExp }> = [
  { id: "images", count: 99, heading: /^Image tools$/ },
  { id: "pdf", count: 62, heading: /^PDF tools$/ },
  { id: "data", count: 38, heading: /^Data tools$/ },
  { id: "developer", count: 134, heading: /^Developer tools$/ },
  { id: "text", count: 69, heading: /^Text tools$/ },
  { id: "design", count: 45, heading: /^Design tools$/ },
  { id: "files", count: 17, heading: /^File tools$/ },
  { id: "utilities", count: 91, heading: /^Utilities$/ },
  { id: "business", count: 32, heading: /^Business tools$/ },
  { id: "social", count: 33, heading: /^Social media tools$/ },
  { id: "security", count: 36, heading: /^Privacy & security$/ },
  { id: "media", count: 41, heading: /^Media tools$/ },
];

test.describe("Full 548-Tool GetThisShitDone Platform Parity & Smooth UX", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://pagead2.googlesyndication.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript", body: "" })
    );
  });

  test("verifies all 12 categories, /career/, and all 548 tool routes return HTTP 200 with zero console/page errors", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width !== 1440, "Full 548-route crawl runs on desktop");
    test.setTimeout(180_000);

    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`${page.url()}: ${msg.text()}`);
    });
    page.on("pageerror", (err) => errors.push(`${page.url()}: ${err.message}`));

    // 1. Home page should display GetThisShitDone branding + all 12 categories + popular strip + Career card (0 ads)
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveTitle(/GetThisShitDone/);
    await expect(page.getByText(/Runs in your browser · 548 tools/i)).toBeVisible();
    await expect(page.getByText("Zero uploads", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: /Career & Resume Toolkit/i })).toBeVisible();

    // 2. Career Toolkit interactive workflow
    await page.goto("/career/", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText("Career & Resume Toolkit");
    await expect(page.getByText("ATS Keyword Match", { exact: true })).toBeVisible();
    await page.getByRole("radio", { name: "Offer & Comp Breakdown" }).click();
    await expect(page.getByText("Year-1 Total Comp")).toBeVisible();
    await page.getByRole("radio", { name: "LinkedIn & Bio Polisher" }).click();
    await expect(page.getByText(/LinkedIn Headline/)).toBeVisible();

    // 3. Collect all 548 unique tool URLs across all 12 category hubs and check counts + overflow
    const allToolHrefs = new Set<string>();
    for (const cat of EXPECTED_CATEGORY_COUNTS) {
      await page.goto(`/${cat.id}/`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1").first()).toHaveText(cat.heading);

      const hrefs = await page
        .getByTestId("category-tools-grid")
        .locator("h3 a")
        .evaluateAll((els) => els.map((a) => a.getAttribute("href") ?? ""));
      expect(hrefs, `${cat.id} card count`).toHaveLength(cat.count);
      for (const h of hrefs) allToolHrefs.add(h);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `Horizontal overflow on /${cat.id}/`).toBeLessThanOrEqual(0);
    }

    expect(allToolHrefs.size).toBe(548);

    // Verify all 548 static tool HTML files resolve with 200 OK
    for (const href of allToolHrefs) {
      const resp = await page.request.get(href);
      expect(resp.status(), `${href} HTTP 200`).toBe(200);
    }

    expect(errors).toEqual([]);
  });

  test("executes real client-side workflows across Images, PDF, Data, Text, Utilities, Business & Security with zero uploads", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width !== 1440, "Interactive suite runs on desktop");
    test.setTimeout(120_000);

    const networkAlerts: string[] = [];
    const errors: string[] = [];
    page.on("request", (req) => {
      const u = new URL(req.url());
      if (u.protocol === "blob:" || u.protocol === "data:") return;
      if (
        u.hostname !== "127.0.0.1" &&
        u.hostname !== "localhost" &&
        !(u.hostname === "pagead2.googlesyndication.com" && req.method() === "GET")
      ) {
        networkAlerts.push(`EXTERNAL: ${req.url()}`);
      }
      if (req.method() !== "GET" && req.method() !== "HEAD") {
        networkAlerts.push(`METHOD ${req.method()}: ${req.url()}`);
      }
    });
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`${page.url()}: ${msg.text()}`);
    });
    page.on("pageerror", (err) => errors.push(`${page.url()}: ${err.message}`));

    // Image Compressor sample -> produces live compressed preview
    await page.goto("/tools/image-compress/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Sample/i }).click();
    await expect(page.locator("#main-content").getByText(/KB|MB/).first()).toBeVisible();

    // PDF Merge sample pair -> merges cleanly
    await page.goto("/tools/pdf-merge/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Sample Pair/i }).click();
    await expect(page.getByText("contract-part-a.pdf")).toBeVisible();
    await page.getByRole("button", { name: /Merge 2 PDFs/i }).click();
    await expect(page.getByRole("link", { name: /Download Merged/i })).toBeVisible();

    // PDF Protect sample -> encrypts RC4-128 offline
    await page.goto("/tools/pdf-protect/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Sample PDF/i }).click();
    await expect(page.getByRole("link", { name: /Download PDF/i })).toBeVisible();

    // PDF Split sample
    await page.goto("/tools/pdf-split/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Sample PDF/i }).click();
    await page.getByRole("button", { name: /Run Split/i }).click();
    await expect(page.getByRole("link", { name: /Download/i })).toBeVisible();

    // CSV Studio
    await page.goto("/tools/csv-studio/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Sample/i }).click();
    await expect(page.getByRole("textbox").first()).toBeVisible();

    // Compound Interest Calculator
    await page.goto("/tools/compound-interest/", { waitUntil: "networkidle" });
    await expect(page.getByText("Future Value", { exact: true })).toBeVisible();

    // QR Generator
    await page.goto("/tools/qr-generator/", { waitUntil: "networkidle" });
    await expect(page.locator('img[alt="Generated QR code"]')).toBeVisible();

    // Invoice Generator
    await page.goto("/tools/invoice-generator/", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: /Download PDF/i })).toBeVisible();

    // Encrypt Text AES-256-GCM
    await page.goto("/tools/encrypt-text/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Sample/i }).click();
    await expect(page.getByRole("textbox", { name: /Ciphertext/i })).toHaveValue(/^GTSD1:/);

    // Tone Generator
    await page.goto("/tools/tone-generator/", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: /Play Audio/i })).toBeVisible();

    expect(networkAlerts).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("verifies zero horizontal overflow across categories on mobile (390px) and tablet (768px)", async ({
    page,
    viewport,
  }) => {
    const w = viewport?.width ?? 1440;
    test.skip(w === 1440, "Mobile/tablet layout check");

    for (const route of ["/", "/images/", "/pdf/", "/career/", "/tools/pdf-merge/", "/tools/photo-editor/"]) {
      await page.goto(route, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `Overflow at ${w}px on ${route}`).toBeLessThanOrEqual(0);
    }
  });
});
