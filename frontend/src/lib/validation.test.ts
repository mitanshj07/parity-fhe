import { describe, expect, it } from "vitest";
import { normalizeNftSignalInput } from "./validation";

describe("normalizeNftSignalInput", () => {
  it("returns a canonical decimal string for separated scores", () => {
    expect(normalizeNftSignalInput(" 9,250 ")).toEqual({ value: "9250", error: undefined });
  });

  it("rejects zero", () => {
    expect(normalizeNftSignalInput("0")).toEqual({
      value: undefined,
      error: "Signal must be greater than zero."
    });
  });

  it("rejects non-whole numbers", () => {
    expect(normalizeNftSignalInput("12.5")).toEqual({
      value: undefined,
      error: "Use whole-number NFT valuation scores only."
    });
  });

  it("rejects values above uint64", () => {
    expect(normalizeNftSignalInput("18446744073709551616")).toEqual({
      value: undefined,
      error: "Signal must fit in a uint64 encrypted input."
    });
  });
});
