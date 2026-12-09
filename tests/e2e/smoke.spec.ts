import { expect, test } from "@playwright/test";

test("Static export smoke route renders cleanly across viewports", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Local tools for files, data & code");
  await expect(page).toHaveTitle(/UniKit — the local toolbox/);
  await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute(
    "content",
    "_ngi0HtzhodHMSgzesG2aOErWwS2cLXpm5LHp6eQ4XY"
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    "https://unikit.site/"
  );

  await page.goto("/developer/");
  await expect(page.locator("h1")).toHaveText("Developer tools");
  await expect(page).toHaveTitle(/Developer tools — UniKit/);
  await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute(
    "content",
    "_ngi0HtzhodHMSgzesG2aOErWwS2cLXpm5LHp6eQ4XY"
  );

  // Verify SEO, canonical, OpenGraph & Twitter Card metadata reference UniKit / unikit.site
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://unikit.site/developer/"
  );
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "UniKit");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    "https://unikit.site/developer/"
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://unikit.site/og.png"
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    "content",
    "https://unikit.site/og.png"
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
    "/sitemap.xml",
    "/llms.txt",
    "/llms-full.txt",
  ]) {
    const res = await page.request.get(assetPath);
    expect(res.status(), `Asset ${assetPath}`).toBe(200);
  }

  const manifestRes = await page.request.get("/manifest.webmanifest");
  const manifest = await manifestRes.json();
  expect(manifest.short_name).toBe("UniKit");

  // Verify owner copyright notice in global footer and navigation drawer
  await expect(
    page
      .getByRole("contentinfo")
      .getByText("© 2026 UniKit · All Rights Reserved")
  ).toBeVisible();

  await page.getByRole("button", { name: "Browse categories" }).click();
  await expect(
    page
      .getByRole("dialog", { name: "Browse categories" })
      .getByText("© 2026 UniKit · All Rights Reserved")
  ).toBeVisible();
  await page.keyboard.press("Escape");
});
