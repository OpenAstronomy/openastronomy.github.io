import { z } from "astro/zod";

const text = z.string().trim().min(1, "Cannot be blank");

export const postSchema = z.strictObject({
  title: text,
  date: z.date(),
  summary: text.optional(),
});

export const pageSchema = z.strictObject({ title: text, description: text });

const requiredList = z.array(text).min(1, "List at least one entry");
// A key left empty in frontmatter (e.g. `issues:`) is null.
const optionalList = z.array(text).nullish();

export const adminsSchema = z.record(
  z.string().regex(/^\d{4}$/),
  requiredList,
  {
    error: "Use a four-digit year for each season",
  },
);

export const projectSchema = z.strictObject({
  name: text,
  desc: text,
  difficulty: text,
  // Some archived ideas have only one mentor.
  mentors: requiredList,
  collaborating_projects: requiredList,
  requirements: optionalList,
  initiatives: optionalList,
  project_size: optionalList,
  tags: optionalList,
  issues: z.array(z.httpUrl()).nullish(),
});

const memberSchema = z.strictObject({
  name: text,
  url: z.httpUrl(),
  logo: text,
  description: text.optional(),
  // GitHub links use an owner or owner/repo. Other hosts need a full URL.
  repositories: z
    .object({
      github: text
        .regex(/^[\w.-]+(?:\/[\w.-]+)?\/?$/, "Use owner or owner/repo")
        .optional(),
    })
    .catchall(z.httpUrl())
    .optional(),
  mailinglists: z
    .record(text, z.url({ protocol: /^(https?|mailto)$/ }))
    .optional(),
  chats: z.record(text, z.httpUrl()).optional(),
  socials: z
    .strictObject({
      x: text.optional(),
      mastodon: text.regex(/^@[^@\s]+@[^@\s]+$/, "Use @user@host").optional(),
    })
    .optional(),
});

// Project references are looked up in lowercase. Reject ambiguous keys at source.
export const membersSchema = z.record(
  z.string().lowercase().regex(/^\S+$/),
  memberSchema,
  { error: "Use a lowercase member key without spaces" },
);

// Astro reports the source file for Markdown errors, but not for imported JSON.
export function parseDataFile<T>(
  file: string,
  schema: z.ZodType<T>,
  data: unknown,
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`src/data/${file}\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
