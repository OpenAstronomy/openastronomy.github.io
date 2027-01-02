import { expect, it } from "vitest";
import { formatDate, resolveFeedUrls } from "../news.ts";

it("changes the publication date at midnight UTC", () => {
  expect(formatDate(new Date("2026-06-01T23:59:59Z"))).toBe("Jun 1, 2026");
  expect(formatDate(new Date("2026-06-02T00:00:00Z"))).toBe("Jun 2, 2026");
});

it("resolves feed links and images from the article and leaves external links alone", () => {
  const html = `<a href="#more">More</a> <a href="../">All news</a>
<img src="/img/stars.jpg"> <a href="https://example.org">Elsewhere</a>`;
  expect(resolveFeedUrls(html, "https://openastronomy.org/news/stars/")).toBe(
    `<a href="https://openastronomy.org/news/stars/#more">More</a> <a href="https://openastronomy.org/news/">All news</a>
<img src="https://openastronomy.org/img/stars.jpg"> <a href="https://example.org">Elsewhere</a>`,
  );
});
