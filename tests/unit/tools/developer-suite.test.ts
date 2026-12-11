import { describe, expect, it } from "vitest";
import { decodeTextBase64, encodeTextBase64 } from "@backend/processors/base64";
import { convertCase } from "@backend/processors/case-converter";
import { chmodToStrings, parseOctalChmod } from "@backend/processors/chmod";
import { buildCssClamp } from "@backend/processors/clamp";
import { formatCss, formatHtml, minifyCss, minifyHtml } from "@backend/processors/code-format";
import { buildPlaygroundSrcDoc } from "@backend/processors/code-playground";
import { analyzeColor, contrastRatio, parseColorString } from "@backend/processors/color";
import { evaluateCron } from "@backend/processors/cron";
import { computeDiff } from "@backend/processors/diff";
import { inspectUnicodeCharacters, transformEncoding } from "@backend/processors/encoding";
import { FORMULAS } from "@backend/processors/formulas";
import { buildBranchName, buildGitignore, parseGithubUrl, parseSemver } from "@backend/processors/git-tools";
import { computeAllHashes, computeMd5Hex } from "@backend/processors/hash";
import { buildHexDump } from "@backend/processors/hex-viewer";
import { decodeHtmlEntities, encodeHtmlEntities } from "@backend/processors/html-entities";
import { generateRequestCode, parseCurlCommand } from "@backend/processors/http-client";
import { decodeJwt, signJwtHmac, verifyJwtHmac } from "@backend/processors/jwt";
import { generateMockRecords, recordsToCsv } from "@backend/processors/mock-data";
import { calculateIpv4Subnet, calculateIpv6Subnet, ipRangeToCidr, splitCidrSubnets } from "@backend/processors/network";
import { amountToChequeWords, convertNumberBase, fromRomanNumeral, toRomanNumeral } from "@backend/processors/number-tools";
import { generateSecretItems } from "@backend/processors/password";
import { runRegexMatch } from "@backend/processors/regex";
import { escapeRegexLiteral, extractRegexMatches, splitByRegex } from "@backend/processors/regex-tools";
import { slugifyText } from "@backend/processors/slug";
import { formatSql, minifySql } from "@backend/processors/sql-formatter";
import { buildSqlInClause, convertDataToSql } from "@backend/processors/sql-tools";
import { parseTimestampInput } from "@backend/processors/timestamp";
import { cleanTrackingUrl, decodeUrlText, encodeUrlText, parseUrlDetails } from "@backend/processors/url-tools";
import { parseUserAgent } from "@backend/processors/user-agent";
import { generateIdsBatch } from "@backend/processors/uuid";
import { analyzeWhitespace, cleanInvisibleChars } from "@backend/processors/whitespace";

describe("Developer Tool Pure Logic Suite", () => {
  it("formats and minifies HTML and CSS cleanly", () => {
    const htmlFmt = formatHtml("<div><h1>Hi</h1></div>");
    expect(htmlFmt.ok).toBe(true);
    const htmlMin = minifyHtml("<div>\n  <!-- comment -->\n  <p>Hi</p>\n</div>");
    expect(htmlMin.ok && htmlMin.data).toBe("<div><p>Hi</p></div>");

    const cssFmt = formatCss(".a{color:red;margin:0}");
    expect(cssFmt.ok && cssFmt.data).toContain("color: red;");
    const cssMin = minifyCss(".a {\n  /* c */ color: red;\n}");
    expect(cssMin.ok && cssMin.data).toBe(".a{color:red}");
  });

  it("builds isolated sandboxed HTML playground documents", () => {
    const doc = buildPlaygroundSrcDoc("<h1>Ok</h1>", "h1{color:red}", "console.log(1)", "ch1");
    expect(doc).toContain("<h1>Ok</h1>");
    expect(doc).toContain('CHANNEL = "ch1"');
  });

  it("formats and minifies SQL and builds INSERT / IN clauses", () => {
    const sqlFmt = formatSql("select id,name from users where active=1", { mode: "format", dialect: "postgresql" });
    expect(sqlFmt.ok && sqlFmt.data).toContain("SELECT");
    const sqlMin = minifySql("SELECT id -- note\nFROM users WHERE a = 'x  y'");
    expect(sqlMin.ok && sqlMin.data).toBe("SELECT id FROM users WHERE a = 'x  y'");

    const ins = convertDataToSql("id,name\n1,Ada", { source: "csv", tableName: "users", dialect: "ansi" });
    expect(ins.ok && ins.data).toContain('INSERT INTO "users"');
    const inClause = buildSqlInClause("10, 20, 10", { columnName: "uid", quoteMode: "auto", deduplicate: true, sort: true });
    expect(inClause.ok && inClause.data).toContain("uid IN");
  });

  it("runs regex matching, escaping, splitting, extraction, and Myers diff", () => {
    const m = runRegexMatch("(\\w+)@(\\w+)", "g", "ada@example", "$1");
    expect(m.ok && m.data.matchCount).toBe(1);
    expect(m.ok && m.data.replacedText).toBe("ada");
    expect(escapeRegexLiteral("a.b*").ok).toBe(true);
    expect(splitByRegex("a, b", ",\\s*", "", true, true).ok).toBe(true);
    expect(extractRegexMatches("id=1 id=2", "id=(\\d)", "g", 1, true, true).ok).toBe(true);

    const d = computeDiff('{"a":1,"b":2}', '{"b":3,"a":1}', { mode: "json" });
    expect(d.ok && d.data.addedCount).toBeGreaterThan(0);
    expect(d.ok && d.data.jsonChanges?.[0]).toContain("$.b");
  });

  it("handles Base64, Encodings, HTML entities, URLs, JWT, Hash, Keys/Passwords", async () => {
    const b64 = encodeTextBase64("GetThisShitDone 🚀");
    expect(b64.ok).toBe(true);
    expect(b64.ok && decodeTextBase64(b64.data).ok).toBe(true);

    for (const codec of ["hex", "binary", "decimal", "octal", "base32", "unicode-escape", "codepoints", "rot13", "morse"] as const) {
      const enc = transformEncoding("ABC", codec, "encode");
      expect(enc.ok).toBe(true);
      if (enc.ok) {
        const dec = transformEncoding(enc.data, codec, "decode");
        expect(dec.ok && dec.data).toBe("ABC");
      }
    }
    expect(inspectUnicodeCharacters("A🚀").length).toBe(2);

    const he = encodeHtmlEntities('<a "hi">');
    expect(he.ok && decodeHtmlEntities(he.data)).toMatchObject({ ok: true, data: '<a "hi">' });

    const uEnc = encodeUrlText("a b&c");
    expect(uEnc.ok && decodeUrlText(uEnc.data).ok).toBe(true);
    expect(parseUrlDetails("https://getthisshitdone.com/?utm_source=x&tab=dev").ok).toBe(true);
    const cleaned = cleanTrackingUrl("https://getthisshitdone.com/?utm_source=x&id=42");
    expect(cleaned.ok && cleaned.data.cleaned).toBe("https://getthisshitdone.com/?id=42");

    const signed = await signJwtHmac({ sub: "42" }, "secret-key", "HS256");
    expect(signed.ok).toBe(true);
    if (signed.ok) {
      expect(decodeJwt(signed.data).ok).toBe(true);
      const ver = await verifyJwtHmac(signed.data, "secret-key");
      expect(ver.valid).toBe(true);
    }

    expect(computeMd5Hex(new TextEncoder().encode("abc"))).toBe("900150983cd24fb0d6963f7d28e17f72");
    const digests = await computeAllHashes(new TextEncoder().encode("getthisshitdone"));
    expect(digests.ok && digests.data.sha256.length).toBe(64);
    expect(generateSecretItems({ mode: "password", length: 16, count: 3, uppercase: true, lowercase: true, digits: true, symbols: false, excludeAmbiguous: true, wordCount: 4, separator: "-", capitalizeWords: false }).items).toHaveLength(3);
  });

  it("handles HTTP cURL, Network, Git, UUID, Mock, Timestamp, Cron, Chmod, Case, Numbers, Color, Clamp, Formulas", () => {
    const parsedCurl = parseCurlCommand('curl -X POST https://api.getthisshitdone.com/v1 -H "Authorization: Bearer abc" -d "{}"');
    expect(parsedCurl.ok && parsedCurl.data.method).toBe("POST");
    if (parsedCurl.ok) {
      expect(generateRequestCode(parsedCurl.data, "fetch")).toContain("fetch(");
    }

    const sub = calculateIpv4Subnet("192.168.1.42/24");
    expect(sub.ok && sub.data.usableHosts).toBe(254);
    expect(splitCidrSubnets("10.0.0.0/24", 26).ok).toBe(true);
    expect(ipRangeToCidr("192.168.1.0", "192.168.1.3").ok).toBe(true);
    expect(calculateIpv6Subnet("2001:db8::1/64").ok).toBe(true);

    expect(buildGitignore(["Node", "NextJS"])).toContain("node_modules/");
    expect(buildBranchName("feat", "UK-1", "Hello World")).toBe("feat/UK-1-hello-world");
    expect(parseSemver("v1.2.3-rc.1").ok).toBe(true);
    expect(parseGithubUrl("https://github.com/getthisshitdone/toolbox/blob/main/package.json").ok).toBe(true);

    expect(generateIdsBatch("uuid-v7", 2)).toHaveLength(2);
    expect(generateIdsBatch("nanoid", 2, { nanoLength: 12 })[0]).toHaveLength(12);
    const recs = generateMockRecords([{ name: "id", type: "id" }, { name: "email", type: "email" }], 3, 7);
    expect(recordsToCsv(recs)).toContain("id,email");

    expect(parseTimestampInput("1796750000").ok).toBe(true);
    expect(evaluateCron("*/15 * * * *", 4).ok).toBe(true);

    const ch = parseOctalChmod("755");
    expect(ch).not.toBeNull();
    if (ch) expect(chmodToStrings(ch).symbolic).toBe("-rwxr-xr-x");

    expect(convertCase("hello_world", "camel")).toBe("helloWorld");
    expect(slugifyText("Crème Brûlée Guide")).toBe("creme-brulee-guide");
    expect(cleanInvisibleChars("hi\u200Bthere")).toBe("hithere");
    expect(analyzeWhitespace("a b\t").tabs).toBe(1);

    expect(convertNumberBase("FF", 16).ok).toBe(true);
    expect(toRomanNumeral(2026)).toEqual({ ok: true, data: "MMXXVI" });
    expect(fromRomanNumeral("MMXXVI")).toEqual({ ok: true, data: 2026 });
    expect(amountToChequeWords("42.50").ok).toBe(true);

    const fg = parseColorString("#111111");
    const bg = parseColorString("#FFFFFF");
    expect(fg.ok && bg.ok && contrastRatio(fg.data, bg.data)).toBeGreaterThan(15);
    expect(analyzeColor("#4D6FFF").ok).toBe(true);
    expect(buildCssClamp({ minValPx: 16, maxValPx: 32, minViewportPx: 390, maxViewportPx: 1440, rootPx: 16, property: "font-size" }).cssDecl).toContain("clamp(");

    expect(Object.keys(FORMULAS).length).toBe(40);
    for (const spec of Object.values(FORMULAS)) {
      const defaults = Object.fromEntries(spec.fields.map((f) => [f.key, f.defaultValue]));
      expect(spec.compute(defaults).length).toBeGreaterThan(0);
    }

    expect(parseUserAgent("Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36").browser).toBe("Google Chrome");
    expect(buildHexDump(new Uint8Array([0x55, 0x4b])).rows[0]?.ascii.trim()).toBe("UK");
  });
});
