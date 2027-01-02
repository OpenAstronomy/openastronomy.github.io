/** Astro can silently combine files with the same URL and identical contents. */
export function assertAllEntriesLoaded(
  files: string[],
  entries: { filePath?: string }[],
) {
  // Astro can cache the old filename when a rename leaves the URL unchanged.
  if (files.length === entries.length) return;

  const loaded = new Set(entries.map(({ filePath }) => `/${filePath}`));
  const missing = files.filter((file) => !loaded.has(file));
  throw new Error(
    `Found ${files.length} Markdown files but Astro loaded ${entries.length}. ` +
      `Check for filenames that produce the same URL. Rename or remove the duplicate.\n${missing.join("\n")}`,
  );
}
