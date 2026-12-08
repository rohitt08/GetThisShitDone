import { describe, expect, it } from "vitest";
import { verifySmokeConfig } from "@/lib/tools/smoke";

describe("Phase 0 toolchain smoke verification", () => {
  it("normalizes app metadata cleanly without DOM dependencies", () => {
    expect(verifySmokeConfig("  UniKit  ")).toBe("unikit");
  });

  it("provides fake-indexeddb global in Vitest test environment", () => {
    expect(typeof indexedDB).toBe("object");
  });
});
