import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const SOURCE = /\.tsx?$/;
const IMPORTS_EFFECT = /from "effect(\/[^"]*)?"|import "effect(\/[^"]*)?"/;

const sourceFiles = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((file) => SOURCE.test(file) && !file.includes(".test."))
  .map((file) => join("src", file));

it("finds the source files", () => {
  expect(sourceFiles.length).toBeGreaterThan(100);
});

it("starts every module that imports Effect with server-only", () => {
  const missing = sourceFiles.filter((file) => {
    const code = readFileSync(file, "utf8");
    return IMPORTS_EFFECT.test(code) && !code.startsWith('import "server-only";');
  });
  expect(missing).toEqual([]);
});
