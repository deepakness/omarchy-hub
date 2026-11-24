# Scripts

This directory contains utility scripts for the Omarchy Hub website.

## fetch-releases.js

Automatically fetches the latest Omarchy releases from the GitHub releases page and saves them to `data/releases.json`.

### Features

- Scrapes the GitHub releases page without using the API
- Extracts release tags, URLs, and metadata
- Identifies the latest release
- Sorts releases by version (newest first, including prereleases)
- Limits to 10 most recent releases
- Times out after 20 seconds and keeps the existing file on network or parse failures

### Usage

```bash
# Run manually
npm run fetch-releases

# Runs automatically before npm run dev (predev)
npm run dev
```

`npm run build` does not fetch releases; it validates the committed data (`prebuild`).

### Output

The script generates a `data/releases.json` file with the following structure:

```json
[
  {
    "tag": "v2.1.1",
    "url": "https://github.com/omacom/omarchy/releases/tag/v2.1.1",
    "publishedAt": "2024-09-09T19:37:00Z",
    "isLatest": true,
    "changelog": "What changed? content...",
    "description": "Short description extracted from changelog"
  }
]
```

### Integration

The releases data is automatically displayed on the homepage in a "Latest Releases" section above the "Useful Links" section. Each release is shown as a card with:

- Release tag (e.g., v2.1.1)
- "Latest" badge for the most recent release
- Short description
- Publication date
- Link to GitHub release page

## optimize-images.js

Converts every image in `public/setups/`, `public/themes/` and `public/plugins/` to WebP (1080px max width, quality 80), deletes the original file and records a content SHA-256 in the matching `.optimization-metadata.json`. Files whose hash is already recorded are skipped, so repeat runs are cheap and `git pull` never triggers reprocessing.

### Usage

```bash
npm run optimize-images
```

Run it after adding a new setup, theme or plugin screenshot, then reference the `.webp` file in the matching `data/*.json` entry.

## validate-data.js

Checks every data file before a build: ids, required fields, controlled categories and plugin kinds, tag format, links, screenshot paths, orphan files, optimization hashes, the releases file, and the README statistics line.

### Usage

```bash
npm run validate
```

It runs automatically before `npm run build` (`prebuild`) and in CI. It exits non-zero on the first invalid data set and lists every problem it found.

## generate-docs.js

Regenerates `SETUPS.md`, `THEMES.md`, `RESOURCES.md` and `PLUGINS.md` from the JSON files in `data/`, and updates the statistics line between the `<!--STATS:START-->` and `<!--STATS:END-->` markers in `README.md`.

### Usage

```bash
npm run generate-docs
```

The generated markdown files are committed to the repository, so run this before committing new data.
