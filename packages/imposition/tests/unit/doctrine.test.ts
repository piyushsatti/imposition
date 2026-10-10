import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG_SRC = join(HERE, "../../src");

function walk(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
}

describe("package doctrine", () => {
  it("has no @media in package src", () => {
    const files = walk(PKG_SRC).filter((f) => f.endsWith(".css") || f.endsWith(".tsx") || f.endsWith(".ts"));
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      expect(text, file).not.toMatch(/@media/);
    }
  });

  it("has no visualViewport reads in package src", () => {
    const files = walk(PKG_SRC).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      expect(text, file).not.toMatch(/visualViewport/);
    }
  });

  it("bottom-bar rule includes safe-area padding", () => {
    const css = readFileSync(join(PKG_SRC, "styles/styles.css"), "utf8");
    expect(css).toMatch(/\[data-shell-nav\]\[data-nav-pattern="bottom-bar"\][\s\S]*env\(safe-area-inset-bottom/);
  });
});
