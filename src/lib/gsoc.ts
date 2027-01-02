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

function initials(name: string) {
  const words = name.split(/\s+/);
  return words
    .filter((_, i) => i === 0 || i === words.length - 1)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
}

/** Cards show the name, while profile links include the @ for GitHub handles. */
export function formatProfile(person: ProjectEntry["data"]["mentors"][number]) {
  const isHandle = typeof person === "string";
  const name = isHandle ? person : person.name;
  const url = isHandle ? `https://github.com/${name}` : person.url;
  return {
    name,
    url,
    label: isHandle ? `@${name}` : name,
    avatar: isHandle
      ? `https://avatars.githubusercontent.com/${name}?s=160`
      : null,
    initials: isHandle ? null : initials(name),
    host: isHandle ? null : new URL(url).host,
  };
}

export type Profile = ReturnType<typeof formatProfile>;

/** Keep the first occurrence so the main contact stays first on each idea. */
export function uniqueProfiles(people: Profile[]) {
  const profiles = new Map<string, Profile>();
  for (const person of people) {
    const key = new URL(person.url);
    // GitHub handles ignore case. Other sites can have case-sensitive paths.
    if (key.hostname === "github.com") {
      key.pathname = key.pathname.toLowerCase();
    }
    key.pathname = key.pathname.replace(/\/$/, "");
    if (!profiles.has(key.href)) profiles.set(key.href, person);
  }
  return [...profiles.values()];
}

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
    mentors: uniqueProfiles(data.mentors.map(formatProfile)),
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
  row(
    "Mentors",
    project.mentors.map((mentor) => mentor.name),
  ),
  ...getProjectDetailRows(project),
];
