import { describe, expect, it } from "vitest";
import { invariant } from "../../src/lib/assert";

describe("invariant", () => {
  it("does not throw when the condition holds", () => {
    expect(() => invariant(true, "unreachable")).not.toThrow();
  });

  it("throws with the given message when the condition fails", () => {
    expect(() => invariant(false, "boom")).toThrowError("boom");
  });
});
