const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * "Jun 1, 2026". Always in UTC, so a date written as `2026-06-01` never
 * shifts a day with the time zone of the machine that builds the site.
 */
export const formatDate = (date: Date): string => dateFormat.format(date);

/** Feed readers display rendered Markdown outside the original article. */
export function resolveFeedUrls(html: string, articleUrl: string) {
  return html.replace(
    /(<[a-z][^>]*?\s(?:href|src)=)(["'])(.*?)\2/gi,
    (match, prefix, quote, path) =>
      URL.canParse(path)
        ? match
        : `${prefix}${quote}${new URL(path, articleUrl).href}${quote}`,
  );
}
