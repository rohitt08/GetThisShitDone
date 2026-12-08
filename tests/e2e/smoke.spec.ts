import { expect, test } from "@playwright/test";

test("Static export smoke route renders cleanly across viewports", async ({ page, viewport }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Local tools for files, data & code");
  await expect(page).toHaveTitle(/UnitKit — the local toolbox/);

  await page.goto("/developer/");
  await expect(page.locator("h1")).toHaveText("Developer tools");
  await expect(page).toHaveTitle(/Developer tools — UnitKit/);

  // Verify SEO, canonical, OpenGraph & Twitter Card metadata reference UnitKit / unitkit.site
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://unitkit.site/developer/"
  );
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "UnitKit");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    "https://unitkit.site/developer/"
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://unitkit.site/og.png"
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    "content",
    "https://unitkit.site/og.png"
  );

  // Verify brand assets & manifests serve cleanly
  for (const assetPath of [
    "/manifest.webmanifest",
    "/manifest.json",
    "/favicon.svg",
    "/favicon.ico",
    "/apple-touch-icon.png",
    "/icon-192.png",
    "/icon-512.png",
    "/logo.svg",
    "/og.png",
    "/robots.txt",
  ]) {
    const res = await page.request.get(assetPath);
    expect(res.status(), `Asset ${assetPath}`).toBe(200);
  }

  const manifestRes = await page.request.get("/manifest.webmanifest");
  const manifest = await manifestRes.json();
  expect(manifest.short_name).toBe("UnitKit");

  // Verify owner copyright notice in desktop sidebar footer or mobile Browse drawer
  if (viewport && viewport.width >= 768) {
    await expect(
      page
        .getByRole("complementary", { name: "Primary sidebar" })
        .getByText("© 2026 UnitKit · UnitKit.site")
    ).toBeVisible();
  } else {
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("button", { name: "Browse", exact: true })
      .click();
    await expect(
      page.getByRole("dialog", { name: "Browse categories" }).getByText("© 2026 UnitKit · UnitKit.site")
    ).toBeVisible();
    await page.keyboard.press("Escape");
  }
});
