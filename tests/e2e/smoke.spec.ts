import { expect, test } from "@playwright/test";

test("Static export smoke route renders cleanly across viewports", async ({ page, viewport }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Local tools for files, data & code");
  await expect(page).toHaveTitle(/GetThisShitDone — the local toolbox/);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    "https://www.getthisshitdone.com/"
  );
  await expect(
    page.locator(
      'head meta[name="google-site-verification"][content="7ylPS0AT_VhpMa9jTB3nU9VPDZfybRjcw87meuFQEo4"]'
    )
  ).toHaveCount(1);
  await expect(
    page.locator('head meta[name="google-adsense-account"][content="ca-pub-1379875798387265"]')
  ).toHaveCount(1);
  await expect(
    page.locator(
      'script[src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1379875798387265"]'
    )
  ).toHaveCount(1);

  await page.goto("/developer/");
  await expect(page.locator("h1")).toHaveText("Developer tools");
  await expect(page).toHaveTitle(/Developer tools — GetThisShitDone/);

  // Verify SEO, canonical, OpenGraph & Twitter Card metadata reference GetThisShitDone / www.getthisshitdone.com
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.getthisshitdone.com/developer/"
  );
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    "content",
    "GetThisShitDone"
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    "https://www.getthisshitdone.com/developer/"
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://www.getthisshitdone.com/og.png"
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    "content",
    "https://www.getthisshitdone.com/og.png"
  );

  // Verify brand assets & manifests serve cleanly
  for (const assetPath of [
    "/ads.txt",
    "/manifest.webmanifest",
    "/favicon.svg",
    "/favicon.ico",
    "/apple-touch-icon.png",
    "/icon-192.png",
    "/icon-512.png",
    "/og.png",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/llms-full.txt",
  ]) {
    const res = await page.request.get(assetPath);
    expect(res.status(), `Asset ${assetPath}`).toBe(200);
  }

  const adsTxtRes = await page.request.get("/ads.txt");
  expect(await adsTxtRes.text()).toContain("pub-1379875798387265");

  const manifestRes = await page.request.get("/manifest.webmanifest");
  const manifest = await manifestRes.json();
  expect(manifest.short_name).toBe("GetThisShitDone");

  // Verify owner copyright notice in global footer only
  await expect(
    page
      .getByRole("contentinfo")
      .getByText("© 2026 GetThisShitDone · All Rights Reserved")
  ).toBeVisible();

  if (viewport && viewport.width >= 1024) {
    await expect(page.getByRole("complementary", { name: "Sidebar navigation" })).toBeVisible();
  } else {
    await page.getByRole("button", { name: "Browse categories" }).click();
    await expect(page.getByRole("dialog", { name: "Browse categories" })).toBeVisible();
    await page.keyboard.press("Escape");
  }
});
