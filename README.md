# openastronomy.github.io

This is the source code for the [openastronomy.org](https://openastronomy.org)
website. The site is built with Astro and outputs static HTML to `html/`.

For code style, CI details, the GSoC content workflow, and dependency update
guidance, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Requirements

Use npm and the latest [Node.js](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm)
24 release to match the CI version in [`.nvmrc`](.nvmrc).
See `engines.node` in [package.json](package.json) for other supported versions.

## Local Development

Install dependencies from the lockfile:

```shell
npm ci
```

Run the dev server:

```shell
npm run dev
```

Build the website:

```shell
npm run build
```

Preview the production build:

```shell
npm run preview
```

## Checks

Run the unit test suite:

```shell
npm test
```

Run tests in watch mode:

```shell
npm run test:watch
```

Format the codebase:

```shell
npm run format
```

Check formatting without writing changes (Markdown is checked by
`npm run lint:md` instead):

```shell
npm run format:check
```

Run ESLint:

```shell
npm run lint
```

Auto-fix ESLint issues where supported:

```shell
npm run lint:fix
```

Run Markdown lint:

```shell
npm run lint:md
```

Auto-fix Markdown lint issues where supported:

```shell
npm run lint:md:fix
```

Run Astro type and content checks:

```shell
npm run astro:check
```

Run the short combined source check:

```shell
npm run check
```

## Link Check

Build the site before running the link check:

```shell
npm run build
```

Check internal links and anchors with [lychee](https://lychee.cli.rs/)
(install it separately, e.g. `brew install lychee`):

```shell
npm run linkcheck
```

The options live in `lychee.toml`. External URLs are skipped, so only local
files and fragment anchors are checked, which keeps CI deterministic. Write
links to this site's own pages as root-relative paths (`/members/`): an
absolute `https://openastronomy.org/...` link counts as external and is not
checked.

## CI

GitHub Actions (`.github/workflows/ci.yml`) is the merge quality gate. It runs
formatting, source lint, Markdown lint, Astro checks, unit tests, a production
build, and an internal link/anchor check.

## Deployment

Pushes to `main` on `OpenAstronomy/openastronomy.github.io` deploy `html/` to
GitHub Pages from the `Deploy to GitHub Pages` CI job.

This needs **Settings → Pages → Source** set to **GitHub Actions**. When moving
off the old Jekyll site, switch that setting _before_ merging the Astro rewrite:
the old branch build would publish the raw source tree. Actions deploys ignore
`CNAME` files: the custom domain comes from **Settings → Pages → Custom
domain**. The root `CNAME` only keeps that domain set if the old branch build
runs before the switch, and can be deleted afterwards.

The build must keep `.well-known/matrix/` (Matrix server discovery for
`openastronomy.org`); CI fails if it is missing.

The Fira Sans font files are downloaded from Google Fonts during the build
(`fonts` in `astro.config.mjs`) and served from the site itself. If the
download fails the build only warns and falls back to system fonts, so CI
also fails when `html/_astro/fonts/` has no font files; re-run the job.

The old Jekyll URLs for GSoC seasons and guides, `/news.html` and individual
posts redirect through `src/pages/[...legacy].ts` using the list in
`src/data/legacy-redirects.json`. Other old URLs (such as the `/projects/*.html`
fragments the old ideas app loaded) are not kept.

The redirect stubs only exist in the built site. Check them with
`npm run build && npm run preview`; `npm run dev` answers those URLs with 404.

The [Universe_OA repository](https://github.com/OpenAstronomy/Universe_OA)
publishes [contributor blogs](https://openastronomy.org/Universe_OA/) separately.
Use the full URL so links work in previews. Leave `/Universe_OA/` free of local
pages and redirects.

CircleCI (`.circleci/config.yml`) builds the site and publishes the `html/`
artifact for pull-request preview.

## Structure

- `public/` contains static passthrough assets such as `robots.txt`, Open Graph
  images, and raw files. Keep the logo URLs in `public/img/logo/` for PyAstro
  and the GitHub Actions workflow docs, and `public/img/members/` for Universe_OA.
  The main site uses the copies in `src/assets/`.
- `src/assets/` contains assets processed by Astro, including member logos and
  backgrounds.
- `src/components/` contains shared Astro components.
- `src/content/` contains the Markdown content: news `posts/`, prose `pages/`
  (the GSoC guides) and GSoC `projects/` (one file per project idea).
- `src/data/` contains JSON data used by pages and components.
- `src/layouts/` contains page and post layout components.
- `src/lib/` contains reusable JavaScript and TypeScript helpers plus unit
  tests.
- `src/pages/` contains Astro routes.
- `src/styles/global.css` is the site's only stylesheet.
- `scripts/` contains the CircleCI preview link rewriter.
