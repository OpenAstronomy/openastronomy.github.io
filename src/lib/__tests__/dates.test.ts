import { expect, it } from "vitest";
import { formatDate } from "../dates.ts";

it("changes the publication date at midnight UTC", () => {
  expect(formatDate(new Date("2026-06-01T23:59:59Z"))).toBe("Jun 1, 2026");
  expect(formatDate(new Date("2026-06-02T00:00:00Z"))).toBe("Jun 2, 2026");
});
