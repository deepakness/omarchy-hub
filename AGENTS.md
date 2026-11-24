# AGENTS.md

Omarchy Hub is a Next.js site listing community themes, setups, plugins, and resources for [Omarchy](https://omarchy.org). Content lives in `data/*.json`. Use npm.

## Adding a theme (from a GitHub issue)

1. Download the screenshot (PNG/JPG) from the submitter's repo into `public/themes/<slug>-1.png` (slug = kebab-case theme name).
2. Run `npm run optimize-images` — converts to WebP (1080px max width) and deletes the original.
3. Add an entry to `data/themes.json` with the next sequential `id`, referencing only the `.webp` file in `screenshot` (e.g. `themes/noir-1.webp`).
4. Add the new file's hash to `public/themes/.optimization-metadata.json` (content SHA-256 hex, e.g. `"noir-1.webp": "db98afa543e0b97016f27394dcf4a0cdf635253b57c303330983d270a2959b85"`; `optimize-images` adds it automatically, so this step is normally not needed).
5. Run `npm run generate-docs` — regenerates THEMES.md and README stats.
6. Verify with `npm run validate && npm run build`.
7. Commit and push, then close the issue with a short comment linking to the live listing. The site is hosted at `https://omarchy.deepakness.com` (themes live at `https://omarchy.deepakness.com/themes`) — do not link to `omarchy.org`, which is the Omarchy project site, not the hub.

## Adding a setup (from a tweet)

1. Save the tweet's media file into `public/setups/setup-<next-id>.<ext>` (e.g. `setup-111.jpeg`).
2. Run `npm run optimize-images` — converts to WebP (1080px max width) and deletes the original; it also updates `public/setups/.optimization-metadata.json`.
3. Add an entry to `data/setups.json` with the next sequential `id`, referencing only the `.webp` file in `screenshot` (e.g. `setups/setup-111.webp`) and the tweet URL as `link` (find it via `x.com/<user>` profile fetch or the syndication API `https://cdn.syndication.twimg.com/tweet-result?id=<status-id>&token=x`).
4. Run `npm run generate-docs` — regenerates SETUPS.md and README stats.
5. Verify with `npm run validate && npm run build`.
6. Commit and push. Setups live at `https://omarchy.deepakness.com/setups` — do not link to `omarchy.org`.

## Adding a plugin (from a GitHub issue)

1. Download or copy a screenshot (PNG/JPG/WebP) into `public/plugins/<slug>-1.<ext>` (slug = kebab-case plugin name). The plugin's own README and the marketplace catalog at `https://plugins.omarchy.org/catalog.json` both have preview images; portrait screenshots are fine, because plugin cards letterbox rather than crop.
2. Run `npm run optimize-images` — converts to WebP (1080px max width), deletes the original and updates `public/plugins/.optimization-metadata.json`.
3. Add an entry to `data/plugins.json` with the next sequential `id`, referencing only the `.webp` file in `screenshot` (e.g. `plugins/omapager-1.webp`). Set `install` to the command that actually works: copy it from the plugin's README or the marketplace `installCommand` field, and check it, since monorepo plugins and plugins that need an extra package differ from the plain `omarchy plugin add <repo> --enable` form.
4. Run `npm run generate-docs` — regenerates PLUGINS.md and README stats.
5. Verify with `npm run validate && npm run build`.
6. Commit and push, then close the issue with a short comment linking to the live listing. Plugins live at `https://omarchy.deepakness.com/plugins` — do not link to `omarchy.org`.

## Adding a resource (from a GitHub issue)

1. Append an entry to `data/resources.json` with the next sequential `id`, a one-line factual `description`, a `category` from the existing vocabulary (Documentation, Article, Discussion, Development, Application, Tool), the canonical URL as `link` (the project repo for apps and tools), the author's display name and 3–4 lowercase hyphenated tags.
2. Run `npm run generate-docs` — regenerates RESOURCES.md and README stats.
3. Verify with `npm run validate && npm run build`.
4. Commit and push, then close the issue with a short comment linking to the live listing. Resources live at `https://omarchy.deepakness.com/resources` — do not link to `omarchy.org`.

`[LINK]` submissions go to `data/links.json` instead: that file is `name` + `url` only, and is reserved for Omarchy's own destinations (site, repo, marketplace, Discord, merch, security, meetups, hardware). Anything with a description, author or category — third-party apps, tools, articles, guides — belongs in `data/resources.json`.

## Maintenance scripts

- `npm run fetch-releases` — updates `data/releases.json` from GitHub. Run before committing when origin has newer release-sync commits.
- `npm run generate-docs` — regenerates SETUPS.md, THEMES.md, RESOURCES.md, PLUGINS.md, and README stats.
- `npm run validate` — checks ids, fields, categories, tags, links, screenshots, image hashes, releases, and README stats; runs automatically before `npm run build`.
- CI (`.github/workflows/ci.yml`) runs lint, typecheck, validation, the generated-docs check, and build on every push and PR.

## Conventions

- Tags: keep them short — start with `unofficial`, then 2–3 tags trimmed from the issue (hyphenate multi-word tags, e.g. `pure-black`). Follow recent entries in `data/themes.json`.
- `featured: true` pins an entry to the top of its homepage strip (themes, setups, plugins, resources); everything else stays newest-first. `Card` and `PluginCard` derive the `#featured` badge from the field, so never add a `featured` tag.
- `deadLink: true` (setups) keeps a source post that is gone in `link` for provenance: the card renders without a link and `SETUPS.md` prints the URL as plain text instead of a dead link. Only use it after confirming the post 404s (the X oEmbed endpoint, `https://publish.twitter.com/oembed?url=<tweet>`).
- Author: plain GitHub username; link: repo URL without `.git`.
- Setups: plain username or name in the entry `name`; `device` summarizes the hardware from the tweet; tags follow entries in `data/setups.json` (e.g. `rgb`, `dual-monitor`, `thinkpad`).
- Plugins: `kind` is one of `bar-widget`, `panel`, `overlay`, `menu`, `service`, `bar`, `suite`, taken from the plugin's `manifest.json`; `category` follows the marketplace vocabulary (Widgets, Productivity, System, Hardware, Appearance, Desktop, Developer Tools); `link` is the repo URL without `.git`; entry descriptions are one factual line, no marketing copy.
- Issue comments: short and factual. Confirm the listing is live, give the listing URL, and state only what the submitter needs to act on (e.g. a screenshot to send, a README fix). No praise padding, no restating the steps.

## Pitfalls

- `optimize-images` processes `public/themes/`, `public/setups/` and `public/plugins/`; if unrelated reprocessing happens, only the new image's changes (new `.webp` + its metadata line) should survive — revert the rest (`git checkout -- public/themes/ public/setups/ public/plugins/`).
- Every screenshot (theme, setup and plugin) is rendered through the `i0.wp.com` CDN by `components/imageUrl.ts`, so a brand-new image only appears once the file is deployed and the CDN has fetched it. Check new screenshots on the deployed site, not just in local dev.
- The CDN caches by URL for about two years, so never replace a screenshot's content under the same filename — add a new file (`<slug>-2.webp`) and update the entry instead.
- Hashes are content-based (SHA-256), so `git pull`/checkouts no longer trigger spurious reprocessing.
