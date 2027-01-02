import { describe, it, expect } from "vitest";
import { buildMemberLinks } from "../members.ts";
import { membersSchema, parseDataFile } from "../schemas.ts";

const base = { name: "Demo", url: "https://demo.org", logo: "demo.png" };

describe("members.json", () => {
  it("requires lowercase keys so project references resolve", () => {
    expect(() => membersSchema.parse({ NovaLab: base })).toThrow(/lowercase/);
  });

  it("reports misspelled fields instead of dropping contact links", () => {
    const demo = { ...base, cahts: { users: "https://example.org" } };
    expect(() =>
      parseDataFile("members.json", membersSchema, { demo }),
    ).toThrow(/members\.json.*cahts.*demo/s);
  });

  it("accepts mailing lists with email addresses and web links", () => {
    const mailinglists = {
      devs: "mailto:devs@example.org",
      users: "https://example.org/users",
    };
    const { demo } = membersSchema.parse({ demo: { ...base, mailinglists } });
    expect(demo.mailinglists).toEqual(mailinglists);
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
});

describe("buildMemberLinks", () => {
  it("returns an empty array when no link fields are set", () => {
    expect(buildMemberLinks(base)).toEqual([]);
  });

  it("builds a github repository link", () => {
    const [link] = buildMemberLinks({
      ...base,
      repositories: { github: "astropy/astropy" },
    });
    expect(link).toEqual({
      href: "https://github.com/astropy/astropy",
      label: "astropy/astropy",
      iconName: "github",
    });
  });

  it("uses the raw URL, its host name and a code icon for other hosts", () => {
    const [link] = buildMemberLinks({
      ...base,
      repositories: {
        savannah: "https://git.savannah.gnu.org/cgit/gnuastro.git",
      },
    });
    expect(link.href).toBe("https://git.savannah.gnu.org/cgit/gnuastro.git");
    expect(link.label).toBe("git.savannah.gnu.org");
    expect(link.iconName).toBe("code");
  });

  it("builds mailing list links with envelope icon", () => {
    const [link] = buildMemberLinks({
      ...base,
      mailinglists: { users: "https://example.com/list" },
    });
    expect(link).toEqual({
      href: "https://example.com/list",
      label: "users",
      iconName: "envelope",
    });
  });

  it("builds chat links with irc icon", () => {
    const [link] = buildMemberLinks({
      ...base,
      chats: { slack: "https://example.com/slack" },
    });
    expect(link.iconName).toBe("irc");
  });

  it("builds an X (Twitter) social link", () => {
    const [link] = buildMemberLinks({
      ...base,
      socials: { x: "astropy" },
    });
    expect(link).toEqual({
      href: "https://x.com/astropy",
      label: "@astropy",
      iconName: "x",
    });
  });

  it("builds a mastodon link from @user@host", () => {
    const [link] = buildMemberLinks({
      ...base,
      socials: { mastodon: "@astropy@mastodon.social" },
    });
    expect(link.href).toBe("https://mastodon.social/@astropy");
    expect(link.iconName).toBe("mastodon");
  });

  it("skips malformed mastodon handles", () => {
    expect(
      buildMemberLinks({ ...base, socials: { mastodon: "astropy" } }),
    ).toEqual([]);
  });

  it("merges all link types into a single list", () => {
    const links = buildMemberLinks({
      ...base,
      repositories: { github: "org/repo" },
      mailinglists: { devs: "https://example.com" },
      chats: { slack: "https://example.com/slack" },
      socials: { x: "demo" },
    });
    expect(links).toHaveLength(4);
  });
});
