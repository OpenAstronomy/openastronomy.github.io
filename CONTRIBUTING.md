# Contributing to openastronomy.github.io

Most changes are [GSoC ideas](#adding-gsoc-content), [member details](#adding-a-member) or [news posts](#adding-a-news-post).
See [Code](#code) for development and testing.

## Adding GSoC content

1. Copy `src/content/projects/_template.md` to `src/content/projects/<year>/<suborg>/<idea>.md`.
   Each idea needs its own URL. In the same folder, `analysis tool.md` and `analysis-tool.md` collide even if their contents are identical.
   You can reuse an idea in a different season.
2. Fill in `name`, `desc`, `difficulty`, `mentors` and `collaborating_projects`.
   You can propose an idea with one mentor. Add others as they join.
   The project needs [at least two committed mentors](src/content/pages/gsoc/suborg_guidelines.md#mentors) before it can run.
   Omit unused optional lists or leave them empty. Blank list items fail validation.
3. Use member keys from `src/data/members.json` for `collaborating_projects`. Capitalisation is ignored.
   External collaborators appear as plain text.

Astro generates the project page at `/gsoc/<year>/<suborg>/<idea>/`, its season card and the mentors list.

### Listing mentors

Put the main contact first. Use a bare GitHub handle without `@`, or give a display name and a full HTTPS profile URL on any site.
You can mix both formats in one proposal.

```yaml
mentors:
  - astrorobot
  - name: Sam Rivera
    url: https://codeberg.org/sam
```

Use the same profile URL across proposals so the mentor appears once on the season page.
GitHub handles use GitHub avatars. Named profiles show initials and the site's hostname.

### Starting a new season

1. Add the year and admin handles to `src/data/gsoc-admins.json`. This creates `/gsoc/<year>/` even before there are any projects.
2. Update the application status, current-year link and previous-editions list in `src/content/pages/gsoc/index.md`.
   Run `npm test` to check that the overview links to every season.

Once contributors are selected, follow the [Universe_OA instructions](https://github.com/OpenAstronomy/Universe_OA#updates-for-a-new-soc-season) to set up their blog feeds and posting dates in that repository.

## Adding a member

Put the logo in `src/assets/members/` and add an entry to `src/data/members.json`.
Use a lowercase key without spaces. Only `name`, `url` and `logo` are required.

```json
{
  "example": {
    "name": "Example",
    "url": "https://example.org/",
    "logo": "example.png",
    "repositories": { "github": "example/project" },
    "mailinglists": { "users": "mailto:users@example.org" },
    "chats": { "matrix": "https://example.org/chat/" }
  }
}
```

Use the plural keys `mailinglists` and `chats` even for a single link.
GitHub accepts an owner or `owner/repo`. Other repository hosts need the full URL.
The build rejects unknown fields. All content fields are defined in [the validation schemas](src/lib/schemas.ts).

## Adding a news post

Create `src/content/posts/YYYY-MM-DD-slug.md` with this frontmatter:

```yaml
---
title: "My post title"
date: 2026-09-27
summary: "One sentence about the post."
---
```

`title` and `date` are required. `summary` is optional but should always be set: it is the text shown for the post on `/news/` and the page's meta description. The post is published at `/news/<file name>/`, e.g. `/news/2026-06-01-gsoc-rules/`. It also appears in `/feed.xml`.

---

## Code

- Put logic in `src/lib/` as TypeScript. Keep Astro runtime imports out so the tests run without Astro.
- Add focused Vitest checks in `src/lib/__tests__/` for mistakes the build or link checker could miss, such as a missing season link or a date shifting across time zones.
- Keep `.astro` frontmatter to data fetching and small transformations.
- Comment what is not obvious from the code (a contract, a security assumption, a workaround).
- Naming: camelCase for variables and functions, PascalCase for types and `.astro` components, kebab-case for CSS classes.
- Write internal links as root-relative paths with a trailing slash (`/members/`). The CircleCI preview rewrites them (`scripts/circleci-preview.sh`).
- Before pushing, run:

  ```sh
  npm run format
  npm run lint:fix
  npm run lint:md:fix
  npm test
  ```

---

## CI

This project uses **two CI systems intentionally** — they serve different purposes:

- **GitHub Actions** (`.github/workflows/ci.yml`) — quality gate for pull requests and pushes to `main`, and the deploy to GitHub Pages.
- **CircleCI** (`.circleci/config.yml`) — generates a preview URL for pull requests via the CircleCI artifact viewer. It runs `npm run build` and rewrites links so the built HTML is browsable at the artifact URL. It does not run tests or linting.

When changing the build command, update both CI configs. GitHub Actions reads the Node.js version from `.nvmrc`; CircleCI uses the `cimg/node:24` image, so change both together when moving to a new Node.js major.

### GitHub Actions jobs

GitHub Actions (`.github/workflows/ci.yml`) runs on pull requests and pushes to `main`. One `build` job runs, in order: Prettier, ESLint (warnings are errors), markdownlint, `astro check`, unit tests, the production build, and a lychee check of internal links and anchors. It must pass before merging. On `main` in the upstream repository, a `deploy` job then publishes the build to GitHub Pages.

---

## Updating dependencies

This is a static site — npm packages only affect developers and CI, not end users. **Update once per GSoC cycle** (roughly every February before the season begins) rather than continuously.

GitHub Actions versions are kept up to date automatically via Dependabot (monthly). npm packages are updated manually:

```bash
# See what has newer versions available
npx npm-check-updates

# Bump all versions in package.json (still respects semver)
npx npm-check-updates -u

# Install the new versions and update the lock file
npm install

# Verify nothing broke
npm run build && npm test && npm run check && npm run format:check
```

If `npm install` reports a peer-dependency conflict that looks wrong (a plugin that does support the new version being rejected), the stale lock file is usually the cause — regenerate it:

```bash
rm -rf node_modules package-lock.json
npm install
```

Major-version bumps usually need migration steps; the error messages typically link the package's upgrade guide.

TypeScript stays on 6.x until `@astrojs/check` and `typescript-eslint` accept 7.x (their peer ranges stop at 6); `.ncurc.json` makes `npm-check-updates` skip it. Remove that file once they do.

Commit both `package.json` and `package-lock.json` together. If `npm run build` or `npm test` fails after the update, check the changelog for the offending package and either fix the issue or pin that package back to the previous version.

**Security alerts**: if GitHub raises a Dependabot security alert for a specific npm package, fix that immediately regardless of the regular update schedule. With "Dependabot security updates" enabled in the repository settings (Settings → Code security), Dependabot opens the fix PR itself.
