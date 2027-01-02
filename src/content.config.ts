import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { pageSchema, postSchema, projectSchema } from "./lib/schemas.ts";

// Keep these patterns in sync with the file counts in each collection's getStaticPaths.
const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: postSchema,
});

// Prose pages (the GSoC guides and the 2015/2016 ideas pages), served at
// their file path by src/pages/[...slug].astro.
const pages = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/pages" }),
  schema: pageSchema,
});

const projects = defineCollection({
  // Load misplaced proposals too, so the build can report the file.
  loader: glob({
    pattern: ["**/*.md", "!**/_*.md"],
    base: "./src/content/projects",
  }),
  schema: projectSchema,
});

export const collections = { posts, pages, projects };
