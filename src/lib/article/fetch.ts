import { assertPublicHttpUrl } from "./ssrf";
import {
  extractFromHtml,
  extractFromMarkdown,
  pickRicher,
} from "./extract";
import type { FetchedArticle } from "./types";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

const MAX_BYTES = 1_800_000;

async function fetchResponse(url: string, timeoutMs: number, extra: HeadersInit = {}) {
  const safe = await assertPublicHttpUrl(url);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(safe.toString(), {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        ...extra,
      },
    });
    const finalUrl = res.url || safe.toString();
    await assertPublicHttpUrl(finalUrl);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function readBody(res: Response) {
  const buf = await res.arrayBuffer();
  if (buf.byteLength > MAX_BYTES) {
    throw new Error("That page is too large to open.");
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(buf);
}

async function fetchLive(url: string): Promise<FetchedArticle> {
  const res = await fetchResponse(url, 14_000);
  if (!res.ok) {
    throw new Error(`The live page returned ${res.status}.`);
  }
  const html = await readBody(res);
  return extractFromHtml(html, res.url || url, "live", "Live page");
}

type WaybackAvailable = {
  archived_snapshots?: {
    closest?: { available?: boolean; url?: string; timestamp?: string; status?: string };
  };
};

async function fetchArchive(url: string): Promise<FetchedArticle> {
  let snapshot: string | null = null;
  let stamp: string | null = null;

  try {
    const availableUrl = `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`;
    const probe = await fetchResponse(availableUrl, 10_000, {
      Accept: "application/json",
    });
    if (probe.ok) {
      const data = (await probe.json()) as WaybackAvailable;
      const closest = data.archived_snapshots?.closest;
      if (closest?.available && closest.url) {
        snapshot = closest.url.replace(/^http:\/\//, "https://");
        snapshot = snapshot.replace(/(\/web\/\d+)(\/)/, "$1id_/");
        stamp = closest.timestamp
          ? closest.timestamp.replace(/(\d{4})(\d{2})(\d{2}).*/, "$1-$2-$3")
          : null;
      }
    }
  } catch {
    snapshot = null;
  }

  if (!snapshot) {
    snapshot = `https://web.archive.org/web/2/${url}`;
  }

  const res = await fetchResponse(snapshot, 16_000);
  if (!res.ok) throw new Error("No public archive snapshot was found.");
  const html = await readBody(res);
  const finalStamp =
    stamp ||
    res.url.match(/\/web\/(\d{4})(\d{2})(\d{2})/)?.slice(1, 4).join("-") ||
    null;
  const article = extractFromHtml(
    html,
    url,
    "archive",
    finalStamp ? `Internet Archive · ${finalStamp}` : "Internet Archive",
  );
  article.canonicalUrl = url;
  return article;
}

async function fetchReader(url: string): Promise<FetchedArticle> {
  const jina = `https://r.jina.ai/${url}`;
  const res = await fetchResponse(jina, 18_000, {
    Accept: "text/plain",
    "X-Return-Format": "markdown",
  });
  const body = await readBody(res);
  if (!res.ok) {
    if (/abuse|blocked/i.test(body)) {
      throw new Error("The public reader blocks this publisher.");
    }
    throw new Error(`Public reader returned ${res.status}.`);
  }
  if (body.length < 80) throw new Error("Public reader returned too little text.");
  const article = await extractFromMarkdown(body, url, "reader", "Public reader");
  article.canonicalUrl = url;
  return article;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out.`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

export async function openArticle(rawUrl: string): Promise<FetchedArticle> {
  const url = (await assertPublicHttpUrl(rawUrl)).toString();

  let live: FetchedArticle | null = null;
  let liveError: string | null = null;
  try {
    live = await fetchLive(url);
  } catch (err) {
    liveError = err instanceof Error ? err.message : "Live fetch failed.";
  }

  const needFallback = !live || live.restricted;
  if (!needFallback && live) return live;

  const settled = await Promise.allSettled([
    withTimeout(fetchArchive(url), 20_000, "Archive"),
    withTimeout(fetchReader(url), 22_000, "Reader"),
  ]);

  const fallbacks = settled
    .filter((result): result is PromiseFulfilledResult<FetchedArticle> => result.status === "fulfilled")
    .map((result) => result.value)
    .sort((a, b) => b.wordCount - a.wordCount);

  let best = live;
  for (const candidate of fallbacks) {
    best = pickRicher(best ?? candidate, best ? candidate : null);
  }

  const failNotes: string[] = [];
  if (liveError) failNotes.push(liveError.replace(/\.$/, ""));
  for (const result of settled) {
    if (result.status === "rejected") {
      const message = result.reason instanceof Error ? result.reason.message : String(result.reason);
      failNotes.push(message.replace(/\.$/, ""));
    }
  }

  if (!best) {
    throw new Error(
      `${failNotes.slice(0, 3).join(". ")}. Vellum does not log into subscriptions — it only uses the live page or a public archive.`,
    );
  }

  if (best.restricted && fallbacks.length === 0) {
    best.sourceLabel = liveError
      ? `Partial · ${liveError}`
      : "Partial · publisher likely gates the rest";
  }

  return best;
}
