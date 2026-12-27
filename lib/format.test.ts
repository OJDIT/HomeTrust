import { describe, expect, it } from "vitest";
import { formatNairaKobo, nairaToKobo } from "./format";

describe("money helpers", () => {
  it("converts decimal naira to integer kobo without floating point math", () => {
    expect(nairaToKobo("3500")).toBe(350000);
    expect(nairaToKobo("12.35")).toBe(1235);
  });

  it("rejects invalid or negative money inputs", () => {
    expect(() => nairaToKobo("1.234")).toThrow();
    expect(() => formatNairaKobo(-1)).toThrow();
  });

  it("formats integer kobo as NGN", () => {
    expect(formatNairaKobo(350000)).toContain("3,500.00");
  });
});
