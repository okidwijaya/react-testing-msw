import { describe, expect, it } from "vitest";
import { formatName } from "./formatName";

describe("formatName", () => {
  it("should format the name correctly", () => {
    expect(formatName("John", "Doe")).toBe("John Doe");
  });

  it("should handle empty first name", () => {
    expect(formatName("", "Doe")).toBe("Doe");
  });

  it("should handle empty last name", () => {
    expect(formatName("John", "")).toBe("John");
  });

  it("should handle both names empty", () => {
    expect(formatName("", "")).toBe("");
  });

  it("should trim extra spaces", () => {
    expect(formatName(" John ", " Doe ")).toBe("John Doe");
  });

  it("should handle whitespace-only names", () => {
    expect(formatName("   ", "   ")).toBe("");
  });
});
