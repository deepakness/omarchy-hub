import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseReleasesFromHTML,
  compareVersions,
  assertValidParsedReleases,
} from './fetch-releases.js';

const SAMPLE_RELEASES_HTML = `
<section>
  <article>
    <a href="/omacom/omarchy/releases/tag/v4.5.0-rc2">v4.5.0-rc2</a>
    <relative-time class="no-wrap" datetime="2026-06-01T12:00:00Z">Jun 1, 2026</relative-time>
    <div class="markdown-body my-3">
      <p>Omarchy 4.5 (aka Quattro RS!) release candidate with shell plugin updates.</p>
    </div>
  </article>
  <article>
    <a href="/omacom/omarchy/releases/tag/v4.4.1">v4.4.1</a>
    <span class="Label Label--success">Latest</span>
    <relative-time class="no-wrap" datetime="2026-05-20T09:30:00Z">May 20, 2026</relative-time>
    <div class="markdown-body my-3">
      <p>Omarchy v4.4.1 Fixes bar widget crashes &amp; improves Wayland startup.</p>
    </div>
  </article>
  <article>
    <a href="/basecamp/omarchy/releases/tag/v4.4.0">v4.4.0</a>
    <relative-time class="no-wrap" datetime="2026-05-01T08:00:00Z">May 1, 2026</relative-time>
    <div class="markdown-body my-3">
      <p>SHA256: 0123456789abcdef Major release introducing the plugin manager and new default themes.</p>
    </div>
  </article>
</section>
`;

test('parseReleasesFromHTML extracts tags, dates, latest badge, and descriptions', () => {
  const releases = parseReleasesFromHTML(SAMPLE_RELEASES_HTML);

  assert.equal(releases.length, 3);
  assert.deepEqual(
    releases.map((r) => r.tag),
    ['v4.5.0-rc2', 'v4.4.1', 'v4.4.0']
  );

  // Latest badge should match v4.4.1 even though v4.5.0-rc2 appears first.
  assert.equal(releases[0].isLatest, false);
  assert.equal(releases[1].isLatest, true);
  assert.equal(releases[2].isLatest, false);

  assert.equal(releases[0].publishedAt, '2026-06-01T12:00:00Z');
  assert.equal(releases[1].publishedAt, '2026-05-20T09:30:00Z');
  assert.equal(releases[2].url, 'https://github.com/omacom/omarchy/releases/tag/v4.4.0');

  assert.match(releases[0].description, /^Omarchy 4\.5 \(aka Quattro RS!\)/);
  assert.equal(releases[1].description, 'Fixes bar widget crashes & improves Wayland startup.');
  assert.equal(
    releases[2].description,
    'Major release introducing the plugin manager and new default themes.'
  );
});

test('parseReleasesFromHTML falls back to first tag when no Latest badge is present', () => {
  const html = `
    <a href="/omacom/omarchy/releases/tag/v4.2.0">v4.2.0</a>
    <relative-time class="no-wrap" datetime="2026-04-10T00:00:00Z"></relative-time>
    <div class="markdown-body"><p>Release notes.</p></div>
  `;
  const releases = parseReleasesFromHTML(html);

  assert.equal(releases.length, 1);
  assert.equal(releases[0].tag, 'v4.2.0');
  assert.equal(releases[0].isLatest, true);
});

test('compareVersions sorts core versions and prereleases correctly', () => {
  assert.ok(compareVersions('v4.5.0', 'v4.4.9') > 0);
  assert.ok(compareVersions('v4.5.0', 'v4.5.0-rc3') > 0);
  assert.ok(compareVersions('v4.5.0-rc3', 'v4.5.0-rc2') > 0);
  assert.ok(compareVersions('v4.5.0-rc.10', 'v4.5.0-rc.2') > 0);
  assert.equal(compareVersions('v4.5.0', 'v4.5.0'), 0);

  const sorted = ['v4.4.0', 'v4.5.0-rc1', 'v4.5.0', 'v4.5.0-rc2'].sort((a, b) =>
    compareVersions(b, a)
  );
  assert.deepEqual(sorted, ['v4.5.0', 'v4.5.0-rc2', 'v4.5.0-rc1', 'v4.4.0']);
});

test('assertValidParsedReleases rejects empty, partial, dateless, and invalid scrapes', () => {
  const valid = parseReleasesFromHTML(SAMPLE_RELEASES_HTML);
  assert.doesNotThrow(() => assertValidParsedReleases(valid, valid));

  assert.throws(() => assertValidParsedReleases([], valid), /Parsed 0 releases/);
  assert.throws(() => assertValidParsedReleases(valid.slice(0, 1), valid), /Parsed only 1/);
  assert.throws(
    () =>
      assertValidParsedReleases(
        valid.map((r) => ({ ...r, publishedAt: null })),
        valid
      ),
    /missing all publishedAt dates/
  );
  assert.throws(
    () =>
      assertValidParsedReleases(
        valid.map((r, idx) => (idx === 0 ? { ...r, tag: 'not-a-tag' } : r)),
        valid
      ),
    /invalid release tag/
  );
});
