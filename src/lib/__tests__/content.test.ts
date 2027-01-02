import { it, expect } from "vitest";
import { assertAllEntriesLoaded } from "../content.ts";

const source = "src/content/projects/2027/sunpy/analysis-tool.md";
const copy = "src/content/projects/2027/sunpy/analysis tool.md";

it("names a proposal that Astro silently combined with another", () => {
  expect(() =>
    assertAllEntriesLoaded([`/${source}`, `/${copy}`], [{ filePath: source }]),
  ).toThrow(copy);
});

it("allows a rename when Astro caches the previous filename", () => {
  expect(() =>
    assertAllEntriesLoaded([`/${copy}`], [{ filePath: source }]),
  ).not.toThrow();
});
