import { describe, it, expect } from "vitest";
import overview from "../../content/pages/gsoc/index.md?raw";
import {
  admins,
  assertAllProjectsLoaded,
  buildProjectMeta,
  formatProfile,
  getProjectCardRows,
  uniqueProfiles,
} from "../gsoc.ts";
import { adminsSchema, projectSchema } from "../schemas.ts";

// The first two seasons have standalone Markdown pages without admin entries.
it.each(["2015", "2016", ...Object.keys(admins)])(
  "links the %s season from src/content/pages/gsoc/index.md",
  (year) => {
    const linked = [`./${year}/`, `/gsoc/${year}/`].some(
      (url) =>
        overview.includes(`](${url})`) || overview.includes(`href="${url}"`),
    );
    expect(linked, `Add a link to ./${year}/ in the GSoC overview`).toBe(true);
  },
);

it.each([{ next: ["alice"] }, { 2027: [] }, { 2027: [" "] }])(
  "rejects invalid season data %o",
  (data) => {
    expect(adminsSchema.safeParse(data).success).toBe(false);
  },
);

const idea = {
  name: "Radio Spectra",
  desc: "Improve radiospectra",
  difficulty: "medium",
  mentors: ["alice"],
  collaborating_projects: ["sunpy"],
};

it.each([
  { name: " " },
  { desc: "" },
  { difficulty: " " },
  { mentors: [] },
  { mentors: [""] },
  { mentors: ["https://codeberg.org/sam"] },
  { mentors: [{ name: " ", url: "https://codeberg.org/sam" }] },
  { mentors: [{ name: "Sam" }] },
  { mentors: [{ name: "Sam", url: "https:sam" }] },
  { mentors: [{ name: "Sam", url: "http://codeberg.org/sam" }] },
  { mentors: [{ name: "Sam", url: "https://user:pass@example.org/" }] },
  { collaborating_projects: ["  "] },
  { issues: ["not a URL"] },
])("rejects invalid project fields %o", (fields) => {
  expect(projectSchema.safeParse({ ...idea, ...fields }).success).toBe(false);
});

it("accepts a new idea with one mentor and an empty issues field", () => {
  const data = projectSchema.parse({
    ...idea,
    mentors: [" alice "],
    issues: null,
  });
  const project = buildProjectMeta({ id: "2027/sunpy/idea", data });
  expect(project.mentors[0].url).toBe("https://github.com/alice");
  expect(project.issues).toEqual([]);
});

it("keeps the main contact first and uses the supplied name and profile URL", () => {
  const sam = { name: "Sam Rivera", url: "https://codeberg.org/sam" };
  const data = projectSchema.parse({ ...idea, mentors: [sam, "alice"] });
  const project = buildProjectMeta({ id: "2027/sunpy/idea", data });
  expect(project.mentors[0]).toMatchObject({ ...sam, initials: "SR" });
  expect(project.mentors[1]).toMatchObject({
    label: "@alice",
    url: "https://github.com/alice",
    avatar: "https://avatars.githubusercontent.com/alice?s=160",
  });
  expect(getProjectCardRows(project)).toContainEqual({
    label: "Mentors",
    values: [sam.name, "alice"],
  });
});

it("lists a shared profile once while keeping namesakes on different hosts", () => {
  const sam = { name: "Sam", url: "https://codeberg.org/sam" };
  const other = { name: "Sam", url: "https://git.example.edu/people/sam" };
  const profiles = [
    sam,
    { ...sam },
    other,
    "Alice",
    { name: "Alice", url: "https://github.com/alice/" },
  ].map(formatProfile);
  expect(uniqueProfiles(profiles).map((p) => p.url)).toEqual([
    sam.url,
    other.url,
    "https://github.com/Alice",
  ]);
});

it("links mixed-case member keys and keeps external collaborators as text", () => {
  const project = buildProjectMeta({
    id: "2026/sunpy/idea",
    data: {
      ...idea,
      collaborating_projects: ["Astronomy-Commons", "External-Org"],
    },
  });
  expect(project.collaborators).toEqual([
    {
      label: "Astronomy Data Commons",
      href: "/members/#astronomy-data-commons",
    },
    { label: "External-Org", href: null },
  ]);
});

describe("assertAllProjectsLoaded", () => {
  const source = "src/content/projects/2027/sunpy/analysis-tool.md";
  const copy = "src/content/projects/2027/sunpy/analysis tool.md";

  it("names a proposal that Astro silently combined with another", () => {
    expect(() =>
      assertAllProjectsLoaded(
        [`/${source}`, `/${copy}`],
        [{ filePath: source }],
      ),
    ).toThrow(copy);
  });

  it("allows a rename when Astro caches the previous filename", () => {
    expect(() =>
      assertAllProjectsLoaded([`/${copy}`], [{ filePath: source }]),
    ).not.toThrow();
  });
});

it.each(["2027/idea", "2027/sunpy/nested/idea", "2027//idea"])(
  "reports the misplaced project %s",
  (id) => {
    expect(() => buildProjectMeta({ id, data: idea })).toThrow(id);
  },
);

it("requires an admin entry so the season page exists", () => {
  expect(() => buildProjectMeta({ id: "9999/sunpy/idea", data: idea })).toThrow(
    "gsoc-admins.json",
  );
});

it("rejects an extra folder even when Astro omits index from the id", () => {
  const id = "2026/sunpy/idea";
  const filePath = `src/content/projects/${id}/index.md`;
  expect(() => buildProjectMeta({ id, filePath, data: idea })).toThrow(
    filePath,
  );
});
