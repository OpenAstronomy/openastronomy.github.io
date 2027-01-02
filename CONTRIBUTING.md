# Contributing to openastronomy.github.io

You can edit content in GitHub’s file editor and open a pull request. Use the CircleCI preview to check the result.
For a local build, see [Checking changes](#checking-changes).

| Task | Where to edit | What to check in the preview |
| --- | --- | --- |
| [Propose an idea](#adding-gsoc-content) | [Projects](src/content/projects) | Open the season card, project page and member links. |
| [Add a mentor](#listing-mentors) | The idea’s Markdown file | Check the main contact and the season’s Mentors section. |
| [Start a season](#starting-a-new-season) | [Admin list](src/data/gsoc-admins.json) and [GSoC overview](src/content/pages/gsoc/index.md) | Follow the link from the overview and check the admins. |
| [Edit a member](#adding-a-member) | [Member directory](src/data/members.json) | Check the logo and follow each edited link. |
| [Publish news](#adding-a-news-post) | [News posts](src/content/posts) | Read the listing and article, then check the feed. |

## Adding GSoC content

1. Copy the [project template](src/content/projects/_template.md) to `src/content/projects/<year>/<suborg>/<idea>.md`.
   For example, `src/content/projects/2027/sunpy/solar-maps.md` creates `/gsoc/2027/sunpy/solar-maps/`.
   Use an existing season or [start a new one](#starting-a-new-season).
2. Fill in `name`, `desc`, `difficulty`, `mentors` and `collaborating_projects` between the two `---` lines.
   Omit unused optional lists or leave them empty. Blank list items fail validation.
   Write the proposal below the second `---`.
3. In `collaborating_projects` use the keys in the [member directory](src/data/members.json).
   For example, `astronomy-commons` links to Astronomy Data Commons. Capitalisation is ignored.
   External collaborators appear as plain text. If a member link is missing, check the spelling of its key.

Each file needs its own URL. In one folder, `analysis tool.md` and `analysis-tool.md` collide even if their contents are identical.
You can reuse an idea in a different season. The site builds the season card and mentor list from the proposal.

### Listing mentors

You can propose an idea with one mentor. Add others as they join.
Confirm [at least two committed mentors](src/content/pages/gsoc/suborg_guidelines.md#mentors) before the project runs.

Put the main contact first. You can mix GitHub handles without `@` and named profiles with full HTTPS URLs.

```yaml
mentors:
  - astrorobot
  - name: Sam Rivera
    url: https://codeberg.org/sam
```

Use the same profile URL across proposals so the mentor appears once on the season page.
GitHub handles use GitHub avatars. Named profiles show initials and the site’s hostname.

### Starting a new season

1. Add the four-digit year and a list of GitHub admin handles to [gsoc-admins.json](src/data/gsoc-admins.json).
   This creates `/gsoc/<year>/` even before the first idea arrives. An empty season lists admins and shows “No mentors listed yet.”
2. Edit the application status and current-year link in the [GSoC overview](src/content/pages/gsoc/index.md).
   Move the previous year into the previous editions list. Run `npm test` to check the overview links to every season.

Once contributors are selected, follow the [Universe_OA instructions](https://github.com/OpenAstronomy/Universe_OA#updates-for-a-new-soc-season) for blog feeds and reporting dates in that repository.

## Adding a member

Add the logo to [the member assets folder](src/assets/members) and the entry inside the outer braces of [members.json](src/data/members.json).
Separate entries with commas. Only `name`, `url` and `logo` are required. The logo filename must match exactly, including capitalisation.

Choose a stable key using lowercase letters, digits and single hyphens. The key `example` creates `/members/#example`.
You can change the display name without breaking links. The page already uses `main`, `site-nav-links` and `who-is-part-of-openastronomy`.

```json
{
  "example": {
    "name": "Example",
    "url": "https://example.org/",
    "logo": "example.png",
    "repositories": {
      "github": "example/project",
      "codeberg": "https://codeberg.org/example/project"
    },
    "mailinglists": { "users": "mailto:users@example.org" },
    "chats": { "matrix": "https://example.org/chat/" },
    "socials": { "x": "example", "mastodon": "@example@social.example.org" }
  }
}
```

- Use the plural keys `mailinglists` and `chats` even for a single link.
- GitHub accepts an owner or `owner/repo`. Other repository hosts need a full URL.
- Use a bare X handle and `@user@host` for Mastodon. The [validation schemas](src/lib/schemas.ts) define the accepted fields.
- Keep existing files under `public/img/members/` in place. Universe_OA uses those public URLs.

## Adding a news post

Create `YYYY-MM-DD-slug.md` directly in [posts](src/content/posts). For example, `2027-01-02-welcome.md` publishes at `/news/2027-01-02-welcome/`.

```markdown
---
title: "Welcome to the new season"
date: 2027-01-02
summary: "Project ideas are open for review."
---

Read the [project ideas](/gsoc/2027/).
```

Set a title and an unquoted date. The date controls ordering. The filename determines the URL.
The optional plain-text summary appears on `/news/` and supplies the page description. Put links in the article body.
The ten newest posts appear in `/feed.xml`.

## Checking changes

Follow the [local setup](README.md#local-development). Before pushing content, run these checks from the repository root.

```sh
npm run lint:md && npm test && npm run build
```

**Run the production build even for content edits.** It catches missing logos and URL collisions that the unit tests can miss.
For code changes, also run `npm run format:check` and `npm run check` for formatting, ESLint and Astro diagnostics.

- Run `npm run preview` to inspect the latest build, including redirects and the feed.
- With [Lychee](https://lychee.cli.rs/) installed, run `npm run linkcheck` after building. It checks local links and anchors in `html/`.
  Follow edited external links yourself.

### Troubleshooting

| Symptom | First thing to check |
| --- | --- |
| Two files produce the same URL | Rename one file. Check for spaces, hyphens and differences in capitalisation. |
| The build reports a missing logo | Compare `logo` in `members.json` with the filename under `src/assets/members/`. |
| A season test fails | Make sure the overview links to every year in the admin list. |
| A formatter or linter reports errors | Run the relevant fix command, then review the diff. |

`npm run format`, `npm run lint:fix` and `npm run lint:md:fix` rewrite files. Keep unrelated edits out of your pull request.

## Code

- Keep data fetching and small transformations in Astro components. Put reusable logic in `src/lib/` as TypeScript.
  Avoid Astro runtime imports there so tests can run without starting the site.
- Add focused Vitest checks in `src/lib/__tests__/` for mistakes the build or link checker could miss, such as a date shifting across time zones.
- Comment on non-obvious constraints, assumptions and workarounds.
- Use camelCase for variables and functions, PascalCase for types and `.astro` components, and kebab-case for CSS classes.
- Write internal page links as paths with a trailing slash, such as `/members/`. The [preview script](scripts/circleci-preview.sh) rewrites them for CircleCI.

## CI

[GitHub Actions](.github/workflows/ci.yml) checks pull requests and pushes to `main`. Fix failures before merging.
On upstream `main` it also [deploys the site](README.md#deployment).

[CircleCI](.circleci/config.yml) builds a preview. Open the **Prepare preview and print its URL** step for the link.
Keep both workflows in sync when changing the build command or the Node major version. GitHub Actions reads [`.nvmrc`](.nvmrc) and CircleCI uses a Node Docker image.

## Updating dependencies

Review npm packages once per GSoC cycle, usually in February. Address security alerts as soon as they arrive.
[Dependabot](.github/dependabot.yml) checks GitHub Actions monthly.

Preview updates within the version ranges in `package.json`.

```sh
npx npm-check-updates --target semver
```

Review the proposed changes, then apply them and update the lockfile.

```sh
npx npm-check-updates --target semver -u
npm install
```

- Review major upgrades separately and read the migration notes.
- [`.ncurc.json`](.ncurc.json) skips TypeScript. Keep it on 6.x until both `@astrojs/check` and `typescript-eslint` support 7.x.
- If npm reports a peer dependency conflict, check which versions each package supports. Choose compatible versions and rerun `npm install`.
- Review the diff, run the [content and code checks](#checking-changes) and commit `package.json` and `package-lock.json` together.
