import { it, expect } from "vitest";
import { buildMemberLinks } from "../members.ts";
import { membersSchema, parseDataFile } from "../schemas.ts";

const base = { name: "Demo", url: "https://demo.org", logo: "demo.png" };

it("requires lowercase keys so project references resolve", () => {
  expect(() => membersSchema.parse({ NovaLab: base })).toThrow(/lowercase/);
});

it("reports misspelled fields instead of dropping contact links", () => {
  const demo = { ...base, cahts: { users: "https://example.org" } };
  expect(() => parseDataFile("members.json", membersSchema, { demo })).toThrow(
    /members\.json.*cahts.*demo/s,
  );
});

it.each([
  { name: " " },
  { repositories: { github: "https://github.com/demo" } },
  { repositories: { savannah: "demo/demo" } },
  { chats: { matrix: "not a URL" } },
  { mailinglists: { devs: "devs@example.org" } },
  { socials: { mastodon: "demo" } },
])("rejects invalid member data %o", (fields) => {
  const data = { demo: { ...base, ...fields } };
  expect(membersSchema.safeParse(data).success).toBe(false);
});

it("expands account names and preserves full contact URLs", () => {
  const { demo } = membersSchema.parse({
    demo: {
      ...base,
      repositories: {
        github: "org/repo",
        savannah: "https://git.example.org/repo",
      },
      mailinglists: {
        devs: "mailto:devs@example.org",
        users: "https://example.org/users",
      },
      chats: { matrix: "https://example.org/chat" },
      socials: { x: "demo", mastodon: "@demo@mastodon.social" },
    },
  });
  const urls = buildMemberLinks(demo).map((link) => link.href);
  expect(urls).toEqual(
    expect.arrayContaining([
      "https://github.com/org/repo",
      "https://git.example.org/repo",
      "mailto:devs@example.org",
      "https://example.org/users",
      "https://example.org/chat",
      "https://x.com/demo",
      "https://mastodon.social/@demo",
    ]),
  );
});
