import { describe, it, expect } from "vitest";
import overview from "../../content/pages/gsoc/index.md?raw";
import {
  admins,
  assertAllProjectsLoaded,
  formatMemberLink,
  getProjectCardRows,
  getProjectDetailRows,
  buildProjectMeta,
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

type ProjectEntry = Parameters<typeof buildProjectMeta>[0];

// A `projects` collection entry with the required fields filled in.
const project = (data: Partial<ProjectEntry["data"]> = {}): ProjectEntry => ({
  id: "2026/sunpy/radiospectra",
  data: {
    name: "Radio Spectra",
    desc: "Improve radiospectra",
    difficulty: "medium",
    mentors: ["alice"],
    collaborating_projects: ["sunpy"],
    ...data,
  },
});

describe("project frontmatter", () => {
  it.each([
    { name: " " },
    { desc: "" },
    { difficulty: " " },
    { mentors: [""] },
    { collaborating_projects: ["  "] },
    { issues: ["not a URL"] },
  ])("rejects %o", (fields) => {
    expect(projectSchema.safeParse(project(fields).data).success).toBe(false);
  });

  it("keeps one-mentor archives and optional fields left empty", () => {
    const data = project({ mentors: [" alice "], issues: null }).data;
    expect(projectSchema.parse(data).mentors).toEqual(["alice"]);
  });
});

describe("formatMemberLink", () => {
  it("returns the member name and a slugified anchor href for a known key", () => {
    const result = formatMemberLink("sunpy");
    expect(result.label).toBe("SunPy");
    expect(result.href).toBe("/members/#sunpy");
  });

  it("links mixed-case project keys to the member's contacts", () => {
    expect(formatMemberLink("juliaAstro")).toEqual({
      label: "JuliaAstro",
      href: "/members/#juliaastro",
    });
  });

  it("slugifies multi-word member names for the href anchor", () => {
    const result = formatMemberLink("astronomy-commons");
    expect(result.href).toContain("#astronomy-data-commons");
  });

  it("returns the raw key with a null href for an unknown member", () => {
    const result = formatMemberLink("Unknown-Org");
    expect(result.label).toBe("Unknown-Org");
    expect(result.href).toBeNull();
  });
});

describe("assertAllProjectsLoaded", () => {
  const idea = "src/content/projects/2027/sunpy/analysis-tool.md";
  const copy = "src/content/projects/2027/sunpy/analysis tool.md";

  it("names a proposal that Astro silently combined with another", () => {
    expect(() =>
      assertAllProjectsLoaded([`/${idea}`, `/${copy}`], [{ filePath: idea }]),
    ).toThrow(copy);
  });

  it("allows a rename when Astro caches the previous filename", () => {
    expect(() =>
      assertAllProjectsLoaded([`/${copy}`], [{ filePath: idea }]),
    ).not.toThrow();
  });
});

describe("buildProjectMeta", () => {
  it.each(["2027/idea", "2027/sunpy/nested/idea", "2027//idea"])(
    "reports the misplaced project %s",
    (id) => {
      expect(() => buildProjectMeta({ ...project(), id })).toThrow(id);
    },
  );

  it("requires an admin entry so the season page exists", () => {
    expect(() =>
      buildProjectMeta({ ...project(), id: "9999/sunpy/idea" }),
    ).toThrow("gsoc-admins.json");
  });

  it("rejects an extra folder even when Astro omits index from the id", () => {
    const filePath = "src/content/projects/2026/sunpy/radiospectra/index.md";
    expect(() => buildProjectMeta({ ...project(), filePath })).toThrow(
      filePath,
    );
  });

  it("takes the year and the page href from the entry id", () => {
    const meta = buildProjectMeta(project());
    expect(meta.year).toBe("2026");
    expect(meta.href).toBe("/gsoc/2026/sunpy/radiospectra/");
  });

  it("copies the required fields", () => {
    const meta = buildProjectMeta(project());
    expect(meta.name).toBe("Radio Spectra");
    expect(meta.desc).toBe("Improve radiospectra");
    expect(meta.difficulty).toBe("medium");
    expect(meta.mentors).toEqual(["alice"]);
  });

  it("copies list fields and resolves collaborators", () => {
    const meta = buildProjectMeta(
      project({
        initiatives: ["GSOC"],
        project_size: ["350 h (Large)"],
        tags: ["python"],
        collaborating_projects: ["sunpy", "unknown"],
        issues: ["https://github.com/x/y/issues/1"],
      }),
    );
    expect(meta.initiatives).toEqual(["GSOC"]);
    expect(meta.projectSize).toEqual(["350 h (Large)"]);
    expect(meta.tags).toEqual(["python"]);
    expect(meta.collaborators).toEqual([
      { label: "SunPy", href: "/members/#sunpy" },
      { label: "unknown", href: null },
    ]);
    expect(meta.issues).toEqual(["https://github.com/x/y/issues/1"]);
  });

  it("turns optional lists that are missing or left empty into []", () => {
    const meta = buildProjectMeta(project({ issues: null }));
    expect(meta.issues).toEqual([]);
    expect(meta.requirements).toEqual([]);
    expect(meta.projectSize).toEqual([]);
  });
});

describe("getProjectCardRows", () => {
  it("returns only filled summary rows", () => {
    const meta = buildProjectMeta(project({ tags: [] }));
    expect(getProjectCardRows(meta)).toEqual([
      { label: "Mentors", values: ["alice"] },
      { label: "Difficulty", values: ["medium"] },
    ]);
  });
});

describe("getProjectDetailRows", () => {
  it("uses the shared detail field ordering", () => {
    const meta = buildProjectMeta(
      project({
        difficulty: "high",
        initiatives: ["GSOC"],
        project_size: ["350 h"],
        tags: ["python"],
      }),
    );
    expect(getProjectDetailRows(meta)).toEqual([
      { label: "Difficulty", values: ["high"] },
      { label: "Initiatives", values: ["GSOC"] },
      { label: "Project size", values: ["350 h"] },
      { label: "Tags", values: ["python"] },
    ]);
  });
});
