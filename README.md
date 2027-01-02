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

Run `npm ci` from the repository root after cloning and whenever the lockfile changes.
Start a local server with `npm run dev` to see edits as you make them.

To inspect the published output, run `npm run build` and then `npm run preview`.
This serves the generated files in `html/`, including redirects.

## Checks

Follow [Checking changes](CONTRIBUTING.md#checking-changes) before pushing.
The production build checks for missing assets and URL collisions.

| Command | What it checks |
| --- | --- |
| `npm run lint:md` | Markdown, including content and documentation |
| `npm test` or `npm run test:watch` | Unit tests, once or after each edit |
| `npm run format:check` | Prettier formatting of non-Markdown files |
| `npm run check` | ESLint and Astro diagnostics, also available separately as `npm run lint` and `npm run astro:check` |

For commands that rewrite files, see [Troubleshooting](CONTRIBUTING.md#troubleshooting).

## Link Check

Install [Lychee](https://lychee.cli.rs/) separately, for example with `brew install lychee`.
Run `npm run build && npm run linkcheck` to check the latest HTML files and anchors.

[lychee.toml](lychee.toml) skips external URLs to keep CI predictable. Link to this site's pages with paths like `/members/`.
An absolute address such as `https://openastronomy.org/members/` counts as external.

## CI

See [CI](CONTRIBUTING.md#ci) for the GitHub Actions checks and the CircleCI preview.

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
