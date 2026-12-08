import { describe, expect, it } from "vitest";
import { verifySmokeConfig } from "@/lib/tools/smoke";

describe("Phase 0 toolchain smoke verification", () => {
  it("normalizes app metadata cleanly without DOM dependencies", () => {
    expect(verifySmokeConfig("  UnitKit  ")).toBe("unitkit");
  });

  it("provides fake-indexeddb global in Vitest test environment", () => {
    expect(typeof indexedDB).toBe("object");
  });
});
