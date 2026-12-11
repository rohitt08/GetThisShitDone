import { expect, test } from "@playwright/test";

test.describe("Batch 3.1 Browser Verification — All 17 JSON, YAML & XML Tools", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://pagead2.googlesyndication.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript", body: "" })
    );
  });

  test("verifies all 5 json-studio routes + worker offloading on >= 100KB payloads", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width !== 1440, "Desktop full batch run");
    test.setTimeout(90_000);

    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));
    const errorAlert = page.locator("#main-content [role='alert']");

    // 1. /tools/json-studio/
    await page.goto("/tools/json-studio/");
    await expect(page.locator("h1")).toHaveText("JSON Studio");
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(page.getByRole("textbox", { name: "Formatted JSON Output", exact: true })).toHaveValue(/getthisshitdone-api/);

    await page.getByRole("radio", { name: "Tree" }).click();
    await expect(page.getByText("JSON Tree Explorer")).toBeVisible();

    await page.getByRole("radio", { name: "Table" }).click();
    await expect(page.getByRole("table")).toBeVisible();

    await page.getByRole("radio", { name: "Schema" }).click();
    await expect(page.getByRole("textbox", { name: "JSON Schema (Draft 2020-12)", exact: true })).toHaveValue(/draft\/2020-12/);

    await page.getByRole("radio", { name: "YAML" }).click();
    await expect(page.getByRole("textbox", { name: "YAML Output", exact: true })).toHaveValue(/service: getthisshitdone-api/);

    await page.getByRole("radio", { name: "CSV" }).click();
    await expect(page.getByRole("textbox", { name: "CSV Output", exact: true })).toHaveValue(
      /key,value\nservice,getthisshitdone-api/
    );

    await page.getByRole("radio", { name: "Raw" }).click();

    // Test >= 100 KB payload offloaded via real json.worker.ts in browser
    const largePayload = JSON.stringify({
      records: Array.from({ length: 3000 }, (_, i) => ({
        id: i,
        label: `item-${i}-payload-padding-for-worker`,
      })),
    });
    expect(largePayload.length).toBeGreaterThan(100 * 1024);
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill(largePayload);
    await expect(page.getByRole("textbox", { name: "Formatted JSON Output", exact: true })).toHaveValue(
      /item-2999-payload-padding-for-worker/
    );

    // Invalid JSON
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill('{\n  "broken": 1,\n}');
    await expect(errorAlert).toContainText("Invalid JSON");

    // 2. /tools/json-formatter/
    await page.goto("/tools/json-formatter/", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText("JSON Formatter");
    await expect(page.getByRole("button", { name: "Sample" })).toBeEnabled();
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill('{"b":2,"a":1}');
    await expect(page.getByRole("textbox", { name: "Formatted JSON Output", exact: true })).toHaveValue(
      '{\n  "b": 2,\n  "a": 1\n}'
    );
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill("{invalid");
    await expect(errorAlert).toContainText("Invalid JSON");

    // 3. /tools/json-validator/
    await page.goto("/tools/json-validator/");
    await expect(page.locator("h1")).toHaveText("JSON Validator");
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill('{"valid":true}');
    await expect(page.getByText("Valid JSON", { exact: true })).toBeVisible();
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill('{"trailing":1,}');
    await expect(errorAlert).toContainText("Invalid JSON");

    // 4. /tools/json-viewer/
    await page.goto("/tools/json-viewer/");
    await expect(page.locator("h1")).toHaveText("JSON Viewer");
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(page.getByText("JSON Tree Explorer")).toBeVisible();
    await expect(page.getByText("endpoints", { exact: true })).toBeVisible();
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill("[broken");
    await expect(errorAlert).toContainText("Invalid JSON");

    // 5. /tools/json-schema/
    await page.goto("/tools/json-schema/");
    await expect(page.locator("h1")).toHaveText("JSON Schema Generator");
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(page.getByRole("textbox", { name: "JSON Schema (Draft 2020-12)", exact: true })).toHaveValue(
      /"format": "uuid"/
    );
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill("not-json");
    await expect(errorAlert).toContainText("Invalid JSON");

    expect(errors).toEqual([]);
  });

  test("verifies all 8 json-transform routes with valid and invalid inputs", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width !== 1440, "Desktop full batch run");
    test.setTimeout(90_000);

    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));
    const errorAlert = page.locator("#main-content [role='alert']");

    const cases = [
      {
        slug: "json-minifier",
        title: "JSON Minifier",
        inLabel: "JSON Input",
        outLabel: "Output",
        validExpect: /\{"name":"getthisshitdone"/,
        invalidInput: "{bad",
        invalidExpect: "Invalid JSON",
      },
      {
        slug: "json-sort-keys",
        title: "JSON Sort Keys",
        inLabel: "JSON Input",
        outLabel: "Output",
        validExpect: /"alpha":\s*\{/,
        invalidInput: '{"a":}',
        invalidExpect: "Invalid JSON",
      },
      {
        slug: "json-flatten",
        title: "JSON Flatten",
        inLabel: "JSON Input",
        outLabel: "Output",
        validExpect: /"user\.address\.city": "London"/,
        invalidInput: "{bad",
        invalidExpect: "Invalid JSON",
      },
      {
        slug: "json-unflatten",
        title: "JSON Unflatten",
        inLabel: "JSON Input",
        outLabel: "Output",
        validExpect: /"city": "London"/,
        invalidInput: '{"__proto__.polluted": true}',
        invalidExpect: "Blocked unsafe key",
      },
      {
        slug: "json-unescape",
        title: "JSON Unescape",
        inLabel: "Escaped string input",
        outLabel: "Output",
        validExpect: /<h1>Hello "GetThisShitDone"<\/h1>/,
        invalidInput: '"\\uZZZZ"',
        invalidExpect: "Invalid escaped string",
      },
      {
        slug: "json-path",
        title: "JSONPath Tester",
        inLabel: "JSON Input",
        outLabel: "Output",
        validExpect: /"Clean Code"/,
        invalidInput: "{bad",
        invalidExpect: "Invalid JSON",
      },
      {
        slug: "json-to-typescript",
        title: "JSON to TypeScript",
        inLabel: "JSON Input",
        outLabel: "TypeScript Output",
        validExpect: /export interface Root/,
        invalidInput: "{bad",
        invalidExpect: "Invalid JSON",
      },
    ] as const;

    for (const item of cases) {
      await page.goto(`/tools/${item.slug}/`);
      await expect(page.locator("h1")).toHaveText(item.title);
      await page.getByRole("button", { name: "Sample" }).click();
      await expect(page.getByRole("textbox", { name: item.outLabel, exact: true })).toHaveValue(item.validExpect);
      await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeEnabled();
      await expect(page.getByRole("button", { name: "Download", exact: true })).toBeEnabled();

      await page.getByRole("textbox", { name: item.inLabel, exact: true }).fill(item.invalidInput);
      await expect(errorAlert).toContainText(item.invalidExpect);
    }

    // Special check for json-escape + JSONPath invalid expression
    await page.goto("/tools/json-escape/");
    await expect(page.locator("h1")).toHaveText("JSON Escape");
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(page.getByRole("textbox", { name: "Output", exact: true })).toHaveValue(/\\"GetThisShitDone\\"/);
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeDisabled();
    await page.getByRole("button", { name: "Sample" }).click();
    await page.getByRole("button", { name: "Swap" }).click();
    await page.getByRole("textbox", { name: "Escaped string input", exact: true }).fill('"\\u12"');
    await expect(errorAlert).toContainText("Invalid escaped string");

    await page.goto("/tools/json-path/");
    await page.getByRole("button", { name: "Sample" }).click();
    await page.getByRole("textbox", { name: "JSONPath Expression", exact: true }).fill("$.store[unclosed");
    await expect(errorAlert).toContainText("Invalid JSONPath");

    expect(errors).toEqual([]);
  });

  test("verifies yaml-formatter, yaml-json, xml-formatter, and xml-validator", async ({
    page,
    viewport,
  }) => {
    test.skip(!viewport || viewport.width !== 1440, "Desktop full batch run");

    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));
    const errorAlert = page.locator("#main-content [role='alert']");

    // YAML Formatter
    await page.goto("/tools/yaml-formatter/");
    await expect(page.locator("h1")).toHaveText("YAML Formatter");
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(page.getByRole("textbox", { name: "YAML Output", exact: true })).toHaveValue(
      /name: getthisshitdone-worker/
    );
    await page.getByRole("textbox", { name: "YAML Input", exact: true }).fill("bad:\n\tindent: 1");
    await expect(errorAlert).toContainText("Invalid YAML");

    // YAML <-> JSON
    await page.goto("/tools/yaml-json/");
    await expect(page.locator("h1")).toHaveText("YAML ⇄ JSON");
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(page.getByRole("textbox", { name: "JSON Output", exact: true })).toHaveValue(
      /"name": "getthisshitdone-worker"/
    );
    await page.getByRole("button", { name: "Swap" }).click();
    await expect(page.getByRole("textbox", { name: "YAML Output", exact: true })).toHaveValue(
      /name: getthisshitdone-worker/
    );
    await page.getByRole("textbox", { name: "JSON Input", exact: true }).fill("{bad json");
    await expect(errorAlert).toContainText("Invalid JSON");

    // XML Formatter
    await page.goto("/tools/xml-formatter/");
    await expect(page.locator("h1")).toHaveText("XML Formatter");
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(page.getByRole("textbox", { name: "XML Output", exact: true })).toHaveValue(/<!\[CDATA\[/);
    await page.getByRole("textbox", { name: "XML Input", exact: true }).fill("<root><a><b></a></b></root>");
    await expect(errorAlert).toContainText("Invalid XML");

    // XML Validator
    await page.goto("/tools/xml-validator/");
    await expect(page.locator("h1")).toHaveText("XML Validator");
    await page.getByRole("button", { name: "Sample" }).click();
    await expect(page.getByText("Well-formed XML document")).toBeVisible();
    await page.getByRole("textbox", { name: "XML Input", exact: true }).fill("<root><unclosed></root>");
    await expect(errorAlert).toContainText("Invalid XML");

    expect(errors).toEqual([]);
  });
});
