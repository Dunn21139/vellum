import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import type { ArticleSource, FetchedArticle } from "./types";

const PAYWALL_HINTS = [
  "subscribe to continue",
  "subscribe to read",
  "become a subscriber",
  "already a subscriber",
  "this article is for subscribers",
  "create an account to continue",
  "sign in to continue reading",
  "you've reached your article limit",
  "you have reached your limit",
  "to continue reading this article",
  "for unlimited access",
  "this story is for subscribers",
  "members can read",
  "unlock this article",
];

const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "hr",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "blockquote",
    "pre",
    "code",
    "ul",
    "ol",
    "li",
    "a",
    "em",
    "i",
    "strong",
    "b",
    "u",
    "s",
    "sub",
    "sup",
    "img",
    "figure",
    "figcaption",
    "picture",
    "source",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    "div",
    "span",
    "section",
  ],
  allowedAttributes: {
    a: ["href", "title", "rel"],
    img: ["src", "alt", "title", "width", "height", "loading"],
    source: ["srcset", "type"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan"],
  },
  allowedSchemes: ["http", "https"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
    img: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, loading: "lazy" },
    }),
  },
};

export function looksRestricted(text: string, wordCount: number) {
  const lower = text.toLowerCase();
  const hinted = PAYWALL_HINTS.some((hint) => lower.includes(hint));
  return wordCount < 180 || (hinted && wordCount < 700);
}

export function wordCountOf(text: string) {
  const words = text.trim().match(/\S+/g);
  return words ? words.length : 0;
}

export function htmlToText(html: string) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\u0026nbsp;/g, " ")
    .replace(/\u0026amp;/g, "\u0026")
    .replace(/\u0026lt;/g, "<")
    .replace(/\u0026gt;/g, ">")
    .replace(/\u0026quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function jsonLdArticle(document: Document) {
  const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
  for (const script of scripts) {
    try {
      const data = JSON.parse(script.textContent || "");
      const nodes = Array.isArray(data) ? data : data["@graph"] ? data["@graph"] : [data];
      for (const node of nodes) {
        const type = String(node?.["@type"] ?? "");
        if (/article/i.test(type) && (node.articleBody || node.description)) {
          return {
            title: node.headline ?? node.name ?? null,
            byline: node.author?.name ?? (Array.isArray(node.author) ? node.author[0]?.name : null),
            published: node.datePublished ?? null,
            text: String(node.articleBody ?? node.description ?? ""),
          };
        }
      }
    } catch {
      // ignore malformed json-ld
    }
  }
  return null;
}

function stripSiteSuffix(title: string) {
  return title.replace(/\s+[|\-–—]\s+[^\-|–—]+$/, "").trim();
}

function pickTitle(
  parsed: ReturnType<Readability["parse"]>,
  document: Document,
  pageUrl: string,
) {
  const og = document.querySelector('meta[property="og:title"]')?.getAttribute("content")?.trim();
  const doc = document.querySelector("title")?.textContent?.trim();
  const parsedTitle = parsed?.title?.trim() || "";
  const site = parsed?.siteName?.trim() || "";
  if (og) return stripSiteSuffix(og);
  if (parsedTitle && site && parsedTitle.toLowerCase() === site.toLowerCase()) {
    return (doc && stripSiteSuffix(doc)) || parsedTitle;
  }
  return parsedTitle || (doc && stripSiteSuffix(doc)) || pageUrl;
}

export function extractFromHtml(
  html: string,
  pageUrl: string,
  source: ArticleSource,
  sourceLabel: string,
): FetchedArticle {
  const wrapped = "<base href=\"" + pageUrl.replace(/"/g, "") + "\">" + html;
  const { document } = parseHTML(wrapped);

  let parsed: ReturnType<Readability["parse"]> = null;
  try {
    parsed = new Readability(document as unknown as Document, {
      nbTopCandidates: 8,
      charThreshold: 80,
    }).parse();
  } catch {
    parsed = null;
  }

  const ld = jsonLdArticle(document as unknown as Document);
  const title = pickTitle(parsed, document as unknown as Document, pageUrl);
  const contentHtml = sanitizeHtml(parsed?.content || "", SANITIZE);
  const textContent = (parsed?.textContent || htmlToText(contentHtml) || ld?.text || "").trim();
  const words = wordCountOf(textContent);
  const host = safeHost(pageUrl);

  const lead =
    parsed?.content?.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ??
    document.querySelector('meta[property="og:image"]')?.getAttribute("content") ??
    null;

  return {
    url: pageUrl,
    canonicalUrl: pageUrl,
    title,
    byline: parsed?.byline || ld?.byline || null,
    excerpt: (parsed?.excerpt || textContent.slice(0, 220)).trim(),
    siteName: parsed?.siteName || host,
    contentHtml:
      contentHtml ||
      (textContent
        ? `<p>${escapeHtml(textContent).replace(/\n{2,}/g, "</p><p>").replace(/\n/g, "<br>")}</p>`
        : "<p>No readable article could be extracted.</p>"),
    textContent,
    wordCount: words,
    source,
    sourceLabel,
    published: parsed?.publishedTime ?? ld?.published ?? null,
    leadImage: lead,
    restricted: looksRestricted(textContent, words),
  };
}

export async function extractFromMarkdown(
  markdown: string,
  pageUrl: string,
  source: ArticleSource,
  sourceLabel: string,
): Promise<FetchedArticle> {
  const html = await marked.parse(markdown, { gfm: true, breaks: false });
  const article = extractFromHtml(String(html), pageUrl, source, sourceLabel);
  if (article.wordCount < 40) {
    const text = markdown.replace(/^---[\s\S]*?---/, "").trim();
    article.textContent = text;
    article.wordCount = wordCountOf(text);
    article.contentHtml = sanitizeHtml(String(html), SANITIZE);
    article.restricted = looksRestricted(text, article.wordCount);
  }
  return article;
}

function safeHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "\u0026amp;")
    .replace(/</g, "\u0026lt;")
    .replace(/>/g, "\u0026gt;");
}

export function pickRicher(a: FetchedArticle, b: FetchedArticle | null) {
  if (!b) return a;
  if (b.wordCount > a.wordCount * 1.15) return b;
  if (a.restricted && !b.restricted && b.wordCount > 180) return b;
  return a;
}
