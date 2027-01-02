import type { CollectionEntry } from "astro:content";
import rawAdmins from "../data/gsoc-admins.json";
import { members, slugify } from "./members.ts";
import { adminsSchema, parseDataFile } from "./schemas.ts";

export const admins = parseDataFile(
  "gsoc-admins.json",
  adminsSchema,
  rawAdmins,
);

/** External collaborators keep their original spelling and have no member link. */
export const formatMemberLink = (key: string) => {
  const memberKey = key.toLowerCase();
  if (!Object.hasOwn(members, memberKey)) return { label: key, href: null };
  const { name } = members[memberKey];
  return { label: name, href: `/members/#${slugify(name)}` };
};

export type CollaboratorLink = ReturnType<typeof formatMemberLink>;

type ProjectEntry = Pick<
  CollectionEntry<"projects">,
  "id" | "filePath" | "data"
>;

/** Astro can silently combine files with the same URL and identical contents. */
export function assertAllProjectsLoaded(
  files: string[],
  entries: Pick<ProjectEntry, "filePath">[],
) {
  // Astro can cache the old filename when a rename leaves the URL unchanged.
  if (files.length === entries.length) return;

  const loaded = new Set(entries.map(({ filePath }) => `/${filePath}`));
  const missing = files.filter((file) => !loaded.has(file));
  throw new Error(
    `Found ${files.length} project files but Astro loaded ${entries.length}. ` +
      `Check for filenames that produce the same URL. Rename or remove the duplicate.\n${missing.join("\n")}`,
  );
}

export const buildProjectMeta = ({ id, filePath, data }: ProjectEntry) => {
  const path = filePath ?? `src/content/projects/${id}.md`;
  // Astro drops a trailing /index from the ID, which can hide an extra folder.
  if (
    !/^\d{4}\/[^/]+\/[^/]+$/.test(id) ||
    path.toLowerCase().endsWith("/index.md")
  ) {
    throw new Error(
      `${path}: expected src/content/projects/<year>/<suborg>/<idea>.md`,
    );
  }
  const [year] = id.split("/");
  if (!Object.hasOwn(admins, year)) {
    throw new Error(
      `${path}: add ${year} to src/data/gsoc-admins.json to create its season page`,
    );
  }

  return {
    name: data.name,
    year,
    href: `/gsoc/${id}/`,
    desc: data.desc,
    difficulty: data.difficulty,
    requirements: data.requirements ?? [],
    mentors: data.mentors,
    initiatives: data.initiatives ?? [],
    projectSize: data.project_size ?? [],
    tags: data.tags ?? [],
    collaborators: data.collaborating_projects.map(formatMemberLink),
    issues: data.issues ?? [],
  };
};

export type ProjectMeta = ReturnType<typeof buildProjectMeta>;

const row = (label: string, values: string[]) => ({ label, values });

/** The labelled rows on a project's own page; empty lists are left out. */
export const getProjectDetailRows = (project: ProjectMeta) =>
  [
    row("Difficulty", [project.difficulty]),
    row("Initiatives", project.initiatives),
    row("Project size", project.projectSize),
    row("Tags", project.tags),
  ].filter((item) => item.values.length > 0);

/** The same rows for a season-page card, led by the mentors. */
export const getProjectCardRows = (project: ProjectMeta) => [
  row("Mentors", project.mentors),
  ...getProjectDetailRows(project),
];
