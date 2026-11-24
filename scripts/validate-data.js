#!/usr/bin/env node

/**
 * Validates the committed data files and their image assets.
 *
 * This is intentionally dependency-free so it can run in CI and in the
 * prebuild hook without installing anything beyond the project itself.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const errors = [];
const fail = (message) => errors.push(message);

const readJson = (relativePath) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
  } catch (error) {
    fail(`${relativePath}: could not read/parse JSON (${error.message})`);
    return null;
  }
};

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';
const isHttpsUrl = (value) => {
  if (typeof value !== 'string') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

const COLLECTIONS = {
  themes: {
    required: ['id', 'name', 'category', 'author', 'screenshot', 'tags'],
    categories: ['Dark Theme', 'Light Theme'],
    hasImages: true,
    hasLink: 'optional',
  },
  setups: {
    required: ['id', 'name', 'description', 'screenshot', 'link', 'device', 'category', 'tags'],
    categories: ['Desktop', 'Laptop', 'Tablet'],
    hasImages: true,
    hasLink: 'required',
  },
  plugins: {
    required: ['id', 'name', 'description', 'kind', 'category', 'author', 'link', 'install', 'screenshot', 'tags'],
    categories: ['Widgets', 'Productivity', 'System', 'Hardware', 'Appearance', 'Desktop', 'Developer Tools'],
    kinds: ['bar-widget', 'panel', 'overlay', 'menu', 'service', 'bar', 'suite'],
    hasImages: true,
    hasLink: 'required',
  },
  resources: {
    required: ['id', 'name', 'description', 'category', 'link', 'author', 'tags'],
    categories: ['Documentation', 'Article', 'Discussion', 'Development', 'Application', 'Tool'],
    hasImages: false,
    hasLink: 'required',
  },
};

const validateCollection = (name, entries, config) => {
  if (!Array.isArray(entries) || entries.length === 0) {
    fail(`${name}: expected a non-empty array`);
    return;
  }

  const ids = entries.map((entry) => entry.id);
  if (!ids.every((id) => typeof id === 'string' && /^[1-9]\d*$/.test(id))) {
    fail(`${name}: every id must be a positive integer string`);
  }
  if (new Set(ids).size !== ids.length) {
    fail(`${name}: duplicate ids found`);
  }
  if (!ids.every((id, index) => index === 0 || Number(id) > Number(ids[index - 1]))) {
    fail(`${name}: ids are not in ascending order`);
  }

  const screenshotRefs = [];

  for (const entry of entries) {
    const label = `${name}[${entry.id ?? '?'}]`;

    for (const field of config.required) {
      const value = entry[field];
      const valid = field === 'tags'
        ? Array.isArray(value) && value.length > 0
        : isNonEmptyString(value);
      if (!valid) {
        fail(`${label}: missing or empty ${field}`);
      }
    }

    if (isNonEmptyString(entry.name) && entry.name !== entry.name.trim()) {
      fail(`${label}: name has leading/trailing whitespace`);
    }

    if (entry.category !== undefined && !config.categories.includes(entry.category)) {
      fail(`${label}: invalid category "${entry.category}"`);
    }

    if (config.kinds && !config.kinds.includes(entry.kind)) {
      fail(`${label}: invalid kind "${entry.kind}"`);
    }

    if (entry.tags !== undefined) {
      if (!Array.isArray(entry.tags)) {
        fail(`${label}: tags must be an array`);
      } else {
        if (new Set(entry.tags).size !== entry.tags.length) {
          fail(`${label}: duplicate tags`);
        }
        for (const tag of entry.tags) {
          if (typeof tag !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tag)) {
            fail(`${label}: invalid tag "${tag}" (use lowercase-hyphenated words)`);
          }
        }
        if (entry.tags.includes('featured')) {
          fail(`${label}: "featured" must be a field, not a tag`);
        }
      }
    }

    if (entry.featured !== undefined && typeof entry.featured !== 'boolean') {
      fail(`${label}: featured must be a boolean`);
    }

    if (entry.deadLink !== undefined) {
      if (name !== 'setups') fail(`${label}: deadLink is only valid on setups`);
      if (typeof entry.deadLink !== 'boolean') fail(`${label}: deadLink must be a boolean`);
    }

    if (entry.link !== undefined) {
      if (!isHttpsUrl(entry.link)) fail(`${label}: link must be an https URL`);
    } else if (config.hasLink === 'required') {
      fail(`${label}: missing link`);
    }

    if (config.hasImages) {
      if (!isNonEmptyString(entry.screenshot)) {
        fail(`${label}: missing screenshot`);
      } else {
        const expectedPrefix = `${name}/`;
        const basename = path.basename(entry.screenshot);
        if (!entry.screenshot.startsWith(expectedPrefix)) {
          fail(`${label}: screenshot must start with "${expectedPrefix}"`);
        }
        if (!entry.screenshot.endsWith('.webp')) {
          fail(`${label}: screenshot must be a .webp file`);
        }
        if (/[A-Z ]/.test(entry.screenshot)) {
          fail(`${label}: screenshot filename must be lowercase and contain no spaces`);
        }
        if (!fs.existsSync(path.join(root, 'public', entry.screenshot))) {
          fail(`${label}: missing image public/${entry.screenshot}`);
        }
        screenshotRefs.push(entry.screenshot);
        if (entry.screenshot !== `${expectedPrefix}${basename}`) {
          fail(`${label}: screenshot must point directly inside public/${expectedPrefix}`);
        }
      }
    }
  }

  if (config.hasImages) {
    if (new Set(screenshotRefs).size !== screenshotRefs.length) {
      fail(`${name}: duplicate screenshot references`);
    }

    const imageDir = path.join(root, 'public', name);
    const metadataFile = path.join(imageDir, '.optimization-metadata.json');
    let metadata = {};
    try {
      metadata = JSON.parse(fs.readFileSync(metadataFile, 'utf8'));
    } catch (error) {
      fail(`${name}: could not read public/${name}/.optimization-metadata.json (${error.message})`);
    }

    const imageFiles = fs.readdirSync(imageDir).filter((file) => !file.startsWith('.'));
    for (const file of imageFiles) {
      if (!file.endsWith('.webp')) {
        fail(`${name}: public/${name}/${file} is not a .webp file (run npm run optimize-images)`);
      }
      if (!screenshotRefs.includes(`${name}/${file}`)) {
        fail(`${name}: orphan image public/${name}/${file} is not referenced by data/${name}.json`);
      }
    }
    if (imageFiles.length !== screenshotRefs.length) {
      fail(`${name}: image count (${imageFiles.length}) does not match references (${screenshotRefs.length})`);
    }

    for (const file of imageFiles) {
      const expected = metadata[file];
      if (!expected) {
        fail(`${name}: no optimization hash for public/${name}/${file}`);
        continue;
      }
      const hash = crypto
        .createHash('sha256')
        .update(fs.readFileSync(path.join(imageDir, file)))
        .digest('hex');
      if (hash !== expected) {
        fail(`${name}: hash mismatch for public/${name}/${file} (run npm run optimize-images)`);
      }
    }

    for (const file of Object.keys(metadata)) {
      if (!imageFiles.includes(file)) {
        fail(`${name}: stale optimization hash for missing file public/${name}/${file}`);
      }
    }
  }
};

const data = {};
for (const name of Object.keys(COLLECTIONS)) {
  data[name] = readJson(`data/${name}.json`);
  if (data[name]) validateCollection(name, data[name], COLLECTIONS[name]);
}

// Links file: name + url only, and reserved for Omarchy's own destinations.
const links = readJson('data/links.json');
if (links) {
  if (!Array.isArray(links) || links.length === 0) {
    fail('links: expected a non-empty array');
  } else {
    for (const [index, link] of links.entries()) {
      if (Object.keys(link).sort().join(',') !== 'name,url') {
        fail(`links[${index}]: expected exactly name and url`);
      }
      if (!isNonEmptyString(link.name)) fail(`links[${index}]: missing name`);
      if (!isHttpsUrl(link.url)) fail(`links[${index}]: url must be an https URL`);
    }
  }
}

// Releases file: generated by scripts/fetch-releases.js.
const releases = readJson('data/releases.json');
if (releases) {
  if (!Array.isArray(releases) || releases.length === 0) {
    fail('releases: expected a non-empty array');
  } else {
    if (releases.filter((release) => release.isLatest === true).length !== 1) {
      fail('releases: expected exactly one entry with isLatest true');
    }
    for (const [index, release] of releases.entries()) {
      const label = `releases[${index}]`;
      if (typeof release.tag !== 'string' || !/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(release.tag)) {
        fail(`${label}: invalid tag "${release.tag}"`);
      }
      if (release.url !== `https://github.com/omacom/omarchy/releases/tag/${release.tag}`) {
        fail(`${label}: url must point at the omacom/omarchy release for ${release.tag}`);
      }
      if (release.publishedAt !== null && (typeof release.publishedAt !== 'string' || Number.isNaN(Date.parse(release.publishedAt)))) {
        fail(`${label}: publishedAt must be null or an ISO date`);
      }
      if (typeof release.isLatest !== 'boolean') fail(`${label}: isLatest must be a boolean`);
      if (typeof release.changelog !== 'string') fail(`${label}: changelog must be a string`);
      if (typeof release.description !== 'string') fail(`${label}: description must be a string`);
    }
  }
}

// README statistics line must match the data.
if (data.themes && data.setups && data.plugins && data.resources) {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const statsMatch = readme.match(/<!--STATS:START-->([\s\S]*?)<!--STATS:END-->/);
  if (!statsMatch) {
    fail('README.md: missing STATS markers');
  } else {
    const stats = statsMatch[1];
    const expected = [
      `${data.setups.length} workstation setups`,
      `${data.themes.length} beautiful themes`,
      `${data.resources.length} useful resources`,
      `${data.plugins.length} shell plugins`,
    ];
    for (const phrase of expected) {
      if (!stats.includes(phrase)) fail(`README.md: stats line is missing "${phrase}" (run npm run generate-docs)`);
    }
  }
}

if (errors.length > 0) {
  console.error(`❌ Data validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`   - ${error}`);
  process.exit(1);
}

console.log('✅ Data validation passed');
console.log(`   ${data.themes.length} themes, ${data.setups.length} setups, ${data.plugins.length} plugins, ${data.resources.length} resources`);
console.log(`   ${links.length} links, ${releases.length} releases, all images and hashes verified`);
