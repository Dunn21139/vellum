/**
 * Links shared from Facebook.
 *
 * Copying a link out of Facebook gives you one of:
 *   - a redirect wrapper:  https://l.facebook.com/l.php?u=<article>&h=…
 *   - the article with tracking added:  https://site.com/story?fbclid=…
 *   - a share link to the post:  https://www.facebook.com/share/p/…  (or m.facebook.com, fb.me …)
 *
 * The first two are unwrapped/cleaned locally. For the third, we fetch the post's
 * public preview (as a link-preview crawler, which skips the login wall) and pull
 * out the article it links to, so Vellum opens the article itself.
 */

const FB_HOSTS = ["facebook.com", "fb.com", "fb.me", "fb.watch"];

const CRAWLER_UAS = [
  "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
];

const TRACKING_PARAMS = ["fbclid", "mibextid", "rdid", "__tn__", "sfnsn"];

export function isFacebookUrl(raw: string) {
  try {
    const host = new URL(raw).hostname.toLowerCase().replace(/^www\./, "");
    return FB_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/** l.facebook.com/l.php?u=… / lm.facebook.com wrappers → the real target. */
function unwrapFacebookRedirect(raw: string, depth = 0): string {
  try {
    const url = new URL(raw);
    const target = url.searchParams.get("u");
    if (depth < 3 && /^(l|lm)\.facebook\.com$/i.test(url.hostname) && target) {
      return unwrapFacebookRedirect(target, depth + 1);
    }
    return raw;
  } catch {
    return raw;
  }
}

function stripFacebookTracking(raw: string): string {
  try {
    const url = new URL(raw);
    let changed = false;
    for (const key of [...url.searchParams.keys()]) {
      if (TRACKING_PARAMS.includes(key) || key.startsWith("__cft__")) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    return changed ? url.toString() : raw;
  } catch {
    return raw;
  }
}

/** Unwrap Facebook redirect links and drop Facebook tracking params. */
export function cleanIncomingUrl(raw: string): string {
  return stripFacebookTracking(unwrapFacebookRedirect(raw));
}

function decodeEntities(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x2F;|&#47;/gi, "/")
    .replace(/\\\//g, "/");
}

/** Find the article a Facebook post links to. Exported for tests. */
export function findSharedLink(html: string): string | null {
  const candidates: string[] = [];

  // Outbound links in the page are wrapped as l.facebook.com/l.php?u=<encoded>.
  for (const match of decodeEntities(html).matchAll(/l\.facebook\.com\/l\.php\?u=([^"&\s<]+)/g)) {
    try {
      candidates.push(decodeURIComponent(match[1]));
    } catch {
      // ignore malformed
    }
  }

  // Fall back to plain URLs in the post's preview text.
  const desc =
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i)?.[1] ??
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+property=["']og:description["']/i)?.[1] ??
    "";
  for (const match of decodeEntities(desc).matchAll(/\bhttps?:\/\/[^\s"'<]+/g)) {
    candidates.push(match[0].replace(/[).,;!?]+$/, ""));
  }

  for (const candidate of candidates) {
    const cleaned = cleanIncomingUrl(candidate);
    if (!/^https?:\/\//i.test(cleaned) || isFacebookUrl(cleaned)) continue;
    if (/(?:fbcdn\.net|fbsbx\.com|instagram\.com)/i.test(cleaned)) continue;
    if (/\.(?:png|jpe?g|gif|webp|mp4|js|css)(?:\?|$)/i.test(cleaned)) continue;
    return cleaned;
  }
  return null;
}

type Fetcher = (url: string, timeoutMs: number, extra?: HeadersInit) => Promise<Response>;
type BodyReader = (res: Response) => Promise<string>;

/** Resolve a Facebook share/post link to the article it shares. */
export async function resolveFacebookShare(
  rawUrl: string,
  fetchResponse: Fetcher,
  readBody: BodyReader,
): Promise<string> {
  const url = new URL(rawUrl);
  if (/^(m|mbasic|web|touch|mobile)\.facebook\.com$/i.test(url.hostname)) {
    url.hostname = "www.facebook.com";
  }

  for (const ua of CRAWLER_UAS) {
    try {
      const res = await fetchResponse(url.toString(), 12_000, {
        "User-Agent": ua,
        Accept: "text/html,application/xhtml+xml",
      });
      if (!res.ok) continue;
      const link = findSharedLink(await readBody(res));
      if (link) return link;
    } catch {
      // try the next user agent
    }
  }

  throw new Error(
    "Couldn't find an article link in that Facebook post. Open the article on Facebook, copy its link, and paste that instead.",
  );
}
