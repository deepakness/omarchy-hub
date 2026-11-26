#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FETCH_TIMEOUT_MS = 20_000;

/**
 * Fetches GitHub releases data by scraping the releases page
 * This avoids using the GitHub API and works with the HTML structure
 */
async function fetchReleases() {
  try {
    console.log('Fetching Omarchy releases from GitHub...');
    
    // Fetch the releases page. The timeout keeps `predev` from hanging when
    // GitHub is slow or unreachable.
    const response = await fetch('https://github.com/omacom/omarchy/releases', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; OmarchyHub/1.0; +https://github.com/deepakness/omarchy-hub)'
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const html = await response.text();
    
    // Parse releases from HTML
    const releases = parseReleasesFromHTML(html);
    const dataPath = path.join(__dirname, '..', 'data', 'releases.json');

    let existingReleases = [];
    if (fs.existsSync(dataPath)) {
      try {
        const parsedExisting = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        if (Array.isArray(parsedExisting)) existingReleases = parsedExisting;
      } catch {
        // Ignore malformed existing file; fresh valid scrape will replace it.
      }
    }

    // Refuse empty or partial parses so GitHub HTML changes cannot corrupt committed data.
    assertValidParsedReleases(releases, existingReleases);
    
    // Save to data file
    fs.writeFileSync(dataPath, JSON.stringify(releases, null, 2) + '\n');
    
    console.log(`✅ Successfully fetched ${releases.length} releases`);
    console.log(`📁 Saved to: ${dataPath}`);
    
    return releases;
  } catch (error) {
    console.error('❌ Error fetching releases:', error.message);
    
    // Fallback to existing data if available
    const dataPath = path.join(__dirname, '..', 'data', 'releases.json');
    if (fs.existsSync(dataPath)) {
      console.log('📁 Using existing releases data as fallback');
      return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    }
    
    // Return empty array if no fallback available
    return [];
  }
}

/**
 * Parses release data from GitHub releases page HTML
 */
function parseReleasesFromHTML(html) {
  const releases = [];
  
  // Extract unique version tags in page order (newest first typically).
  // Upstream moved from basecamp/omarchy to omacom/omarchy; match both paths.
  const releaseLinkRegex = /href="\/(?:basecamp|omacom)\/omarchy\/releases\/tag\/(v[^"]+)"/g;
  const foundTags = [];
  const seen = new Set();
  let match;
  while ((match = releaseLinkRegex.exec(html)) !== null) {
    const tag = match[1].trim();
    if (!seen.has(tag)) {
      seen.add(tag);
      foundTags.push(tag);
    }
  }
  
  // Extract published dates from relative-time elements (in same order as tags)
  const dateRegex = /<relative-time class="no-wrap"[^>]*datetime="([^"]+)"/g;
  const dates = [];
  while ((match = dateRegex.exec(html)) !== null) {
    dates.push(match[1]);
  }
  
  // Identify latest: look for the tag that has the "Latest" success label
  // within the same release entry (without crossing into the next article/tag).
  let latestTag = null;
  for (const tag of foundTags) {
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const latestPattern = new RegExp(
      `href="/(?:basecamp|omacom)/omarchy/releases/tag/${escaped}"(?:(?!</article>)[\\s\\S]){0,800}Label--success[\\s\\S]{0,80}Latest`,
      'i'
    );
    if (latestPattern.test(html)) {
      latestTag = tag;
      break;
    }
  }
  // Fallback: first tag is usually latest
  if (!latestTag && foundTags.length > 0) {
    latestTag = foundTags[0];
  }

  // Extract release body snippets from markdown-body sections (in page order, matches tags)
  // GitHub currently renders each release's notes in a div.markdown-body
  const bodyParts = html.split(/<div[^>]*class="[^"]*markdown-body[^"]*"[^>]*>/i);
  const bodyTexts = [];
  for (let i = 1; i < bodyParts.length; i++) {
    // Take content until a reasonable end; strip tags for clean text
    let raw = bodyParts[i];
    // Limit to avoid pulling in subsequent page content
    const closeIdx = raw.search(/<\/article>|<div[^>]*class="[^"]*Box-footer/i);
    if (closeIdx > 0) raw = raw.substring(0, closeIdx);
    const text = raw
      .replace(/<[^>]+>/g, ' ')
      .replace(/&gt;/g, '>')
      .replace(/&lt;/g, '<')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
    bodyTexts.push(text);
  }
  
  for (let i = 0; i < foundTags.length; i++) {
    const tag = foundTags[i];
    const publishedAt = dates[i] || null;
    const url = `https://github.com/omacom/omarchy/releases/tag/${tag}`;
    const isLatest = tag === latestTag;
    
    // Match body by order (bodies appear in same order as tags on the page)
    let changelog = '';
    let description = '';
    if (bodyTexts[i]) {
      changelog = bodyTexts[i].substring(0, 500);
      description = extractDescription(changelog);
    }
    
    releases.push({
      tag,
      url,
      publishedAt,
      isLatest,
      changelog: changelog + (changelog.length >= 500 ? '...' : ''),
      description
    });
  }
  
  // Sort by version (newest first) as safety. This handles prerelease tags
  // such as v4.5.0-rc3, which the old numeric-only comparator treated as NaN.
  releases.sort((a, b) => compareVersions(b.tag, a.tag));
  
  return releases.slice(0, 10); // Limit to 10 most recent
}

function parseVersion(tag) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/.exec(tag);
  if (!match) return null;
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4] ? match[4].split('.') : [],
  };
}

function compareVersions(a, b) {
  const left = parseVersion(a);
  const right = parseVersion(b);
  if (!left || !right) return a.localeCompare(b);

  for (let i = 0; i < 3; i++) {
    if (left.core[i] !== right.core[i]) return left.core[i] - right.core[i];
  }

  // A final release sorts after its prereleases.
  if (left.prerelease.length === 0 && right.prerelease.length > 0) return 1;
  if (right.prerelease.length === 0 && left.prerelease.length > 0) return -1;

  for (let i = 0; i < Math.max(left.prerelease.length, right.prerelease.length); i++) {
    const leftPart = left.prerelease[i];
    const rightPart = right.prerelease[i];

    if (leftPart === undefined) return -1;
    if (rightPart === undefined) return 1;

    const leftIsNumber = /^\d+$/.test(leftPart);
    const rightIsNumber = /^\d+$/.test(rightPart);

    if (leftIsNumber && rightIsNumber) {
      const difference = Number(leftPart) - Number(rightPart);
      if (difference !== 0) return difference;
    } else if (leftIsNumber) {
      return -1;
    } else if (rightIsNumber) {
      return 1;
    } else {
      const difference = leftPart.localeCompare(rightPart);
      if (difference !== 0) return difference;
    }
  }

  return 0;
}

/**
 * Extracts a short description from the changelog
 */
function extractDescription(changelog) {
  if (!changelog) return '';
  
  let cleanText = changelog
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Skip a leading "Omarchy x.y.z" title, but keep it when it is part of a
  // parenthetical title such as "Omarchy 4.5 (aka Quattro RS!)", which reads
  // better as the opening of the card description.
  const titleMatch = cleanText.match(/^Omarchy\s+v?\d+(?:\.\d+)*\s*/i);
  if (titleMatch) {
    const remainder = cleanText.slice(titleMatch[0].length);
    if (!remainder.startsWith('(')) {
      cleanText = remainder.trim();
    }
  }
  
  // Prefer content after the install blurb if present
  const afterIso = cleanText.match(/SHA256:\s*[a-f0-9]+\s*(.*)/i);
  if (afterIso && afterIso[1] && afterIso[1].length > 40) {
    cleanText = afterIso[1].trim();
  }

  // Take first meaningful chunk (up to ~120 chars, prefer sentence end)
  if (cleanText.length <= 120) {
    return cleanText;
  }
  const cut = cleanText.substring(0, 120);
  const lastPunct = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('!'), cut.lastIndexOf('?'));
  if (lastPunct > 40) {
    return cut.substring(0, lastPunct + 1);
  }
  return cut.trim() + '...';
}

const MIN_EXPECTED_RELEASES = 3;
const SEMVER_TAG_REGEX = /^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/**
 * Guards against empty or partial HTML scrapes overwriting good release data.
 */
function assertValidParsedReleases(releases, existingReleases = []) {
  if (!Array.isArray(releases) || releases.length === 0) {
    throw new Error('Parsed 0 releases from GitHub HTML; refusing to overwrite existing data');
  }

  if (existingReleases.length >= MIN_EXPECTED_RELEASES && releases.length < MIN_EXPECTED_RELEASES) {
    throw new Error(
      `Parsed only ${releases.length} release(s) (expected at least ${MIN_EXPECTED_RELEASES}); refusing to overwrite existing data`
    );
  }

  const latestCount = releases.filter((release) => release.isLatest === true).length;
  if (latestCount !== 1) {
    throw new Error(`Expected exactly 1 latest release, got ${latestCount}`);
  }

  for (const release of releases) {
    if (typeof release.tag !== 'string' || !SEMVER_TAG_REGEX.test(release.tag)) {
      throw new Error(`Parsed invalid release tag "${release.tag}"`);
    }
  }

  const existingHadDates = existingReleases.some((release) => Boolean(release.publishedAt));
  const parsedHasDates = releases.some((release) => Boolean(release.publishedAt));
  if (existingHadDates && !parsedHasDates) {
    throw new Error('Parsed releases are missing all publishedAt dates; refusing to overwrite existing data');
  }
}

// Run if called directly. Comparing resolved paths also works when the project
// path contains spaces or URL-encoded characters.
const isDirectRun =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectRun) {
  fetchReleases().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  });
}

export { fetchReleases, parseReleasesFromHTML, compareVersions, assertValidParsedReleases };
