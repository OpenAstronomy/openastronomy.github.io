import rawMembers from "../data/members.json";
import { membersSchema, parseDataFile } from "./schemas.ts";

export const members = parseDataFile("members.json", membersSchema, rawMembers);
export type MemberDetails = (typeof members)[string];

export type MemberLink = {
  href: string;
  label: string;
  iconName: string;
};

/** Build the icon links in the order shown on each member card. */
export const buildMemberLinks = (details: MemberDetails): MemberLink[] => {
  const links: MemberLink[] = [];
  for (const [key, value] of Object.entries(details.repositories ?? {})) {
    links.push(
      key === "github"
        ? { href: `https://github.com/${value}`, label: value, iconName: key }
        : { href: value, label: new URL(value).hostname, iconName: "code" },
    );
  }
  for (const [label, url] of Object.entries(details.mailinglists ?? {})) {
    links.push({ href: url, label, iconName: "envelope" });
  }
  for (const [label, url] of Object.entries(details.chats ?? {})) {
    links.push({ href: url, label, iconName: "irc" });
  }
  const { x, mastodon } = details.socials ?? {};
  if (x) {
    links.push({ href: `https://x.com/${x}`, label: `@${x}`, iconName: "x" });
  }
  if (mastodon) {
    const [, user, host] = mastodon.split("@");
    links.push({
      href: `https://${host}/@${user}`,
      label: mastodon,
      iconName: "mastodon",
    });
  }
  return links;
};
