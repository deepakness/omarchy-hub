// Image URLs are served through the i0.wp.com (Jetpack/Photon) CDN, the same
// way theme, setup and plugin screenshots reach the browser.

const CDN_ORIGIN = "https://i0.wp.com";
const CDN_PREFIX = `${CDN_ORIGIN}/omarchy.deepakness.com/`;

function baseImageUrl(screenshot: string): string {
  // If it's already a full URL
  if (screenshot.startsWith("http")) {
    try {
      const url = new URL(screenshot);
      // If it's from our domain, add i0.wp.com prefix
      if (url.hostname === "omarchy.deepakness.com") {
        return `${CDN_ORIGIN}/${url.hostname}${url.pathname}${url.search}${url.hash}`;
      }
    } catch {
      // Invalid URL, return as is
    }
    return screenshot;
  }

  // For relative paths, always add i0.wp.com prefix
  const path = screenshot.startsWith("/") ? screenshot : `/${screenshot}`;
  return `${CDN_ORIGIN}/omarchy.deepakness.com${path}`;
}

// Add the Photon width parameter for our own images. External screenshots are
// returned untouched because we cannot know whether they support resizing.
export function getImageUrl(screenshot: string, width?: number): string {
  const url = baseImageUrl(screenshot);
  if (!width || !Number.isFinite(width) || width <= 0) return url;
  if (!url.startsWith(CDN_PREFIX)) return url;

  const resized = new URL(url);
  resized.searchParams.set("w", String(Math.round(width)));
  return resized.toString();
}

// Build a responsive srcset for our own images. Returns undefined for external
// images so the plain src remains the single source.
export function getImageSrcSet(
  screenshot: string,
  widths: number[] = [400, 600, 800, 1080],
): string | undefined {
  if (!baseImageUrl(screenshot).startsWith(CDN_PREFIX)) return undefined;
  return widths.map((width) => `${getImageUrl(screenshot, width)} ${width}w`).join(", ");
}

// Local origin path for our own screenshots, used as an onError fallback when
// i0.wp.com is unavailable or rate-limiting.
export function getLocalImageFallback(screenshot: string): string | null {
  if (screenshot.startsWith("http")) {
    try {
      const url = new URL(screenshot);
      if (url.hostname === "omarchy.deepakness.com") {
        return url.pathname;
      }
    } catch {
      return null;
    }
    return null;
  }
  return screenshot.startsWith("/") ? screenshot : `/${screenshot}`;
}
