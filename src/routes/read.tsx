import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { AskPanel } from "@/components/ask-panel";
import { Briefing } from "@/components/briefing";
import { ReaderToolbar } from "@/components/reader-toolbar";
import { UrlForm } from "@/components/url-form";
import { Button } from "@/components/ui/button";
import { briefArticleFn, fetchArticleFn } from "@/lib/article/actions";
import type { ArticleBriefing } from "@/lib/article/types";
import { loadCachedBrief, saveCachedBrief, saveHistoryItem } from "@/lib/history";
import { usePrefs, type FontSize } from "@/lib/prefs";
import { hostnameOf, readingTime } from "@/lib/utils";

const searchSchema = z.object({
  url: z.string().optional().default(""),
});

export const Route = createFileRoute("/read")({
  validateSearch: (search) => searchSchema.parse(search),
  component: ReadPage,
});

const SIZE_MAP: Record<FontSize, string> = {
  sm: "1.05rem",
  md: "1.125rem",
  lg: "1.25rem",
  xl: "1.4rem",
};

function ReadPage() {
  const { url } = Route.useSearch();
  const theme = usePrefs((s) => s.theme);
  const fontSize = usePrefs((s) => s.fontSize);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const articleQuery = useQuery({
    queryKey: ["article", url],
    enabled: Boolean(url),
    queryFn: async () => {
      const result = await fetchArticleFn({ data: { url } });
      if (!result.ok) throw new Error(result.error);
      return result.article;
    },
  });

  const article = articleQuery.data ?? null;

  useEffect(() => {
    if (!article) return;
    saveHistoryItem({
      url: article.canonicalUrl || article.url,
      title: article.title,
      siteName: article.siteName,
      excerpt: article.excerpt,
      source: article.source,
      wordCount: article.wordCount,
    });
  }, [article]);

  const [briefing, setBriefing] = useState<ArticleBriefing | null>(null);
  const [briefError, setBriefError] = useState<string | null>(null);
  const [briefLoading, setBriefLoading] = useState(false);

  useEffect(() => {
    setBriefing(null);
    setBriefError(null);
    if (!article) return;
    const cached = loadCachedBrief(article.canonicalUrl);
    if (cached) {
      setBriefing(cached);
      return;
    }
    let cancelled = false;
    setBriefLoading(true);
    void briefArticleFn({
      data: { title: article.title, text: article.textContent },
    }).then((result) => {
      if (cancelled) return;
      setBriefLoading(false);
      if (!result.ok) {
        setBriefError(result.error);
        return;
      }
      setBriefing(result.briefing);
      saveCachedBrief(article.canonicalUrl, result.briefing);
    });
    return () => {
      cancelled = true;
    };
  }, [article]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, [url]);

  function toggleSpeak() {
    if (!article) return;
    if (!window.speechSynthesis) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(
      `${article.title}. ${article.textContent.slice(0, 12_000)}`,
    );
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    utteranceRef.current = utterance;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  const site = useMemo(() => hostnameOf(url), [url]);

  if (!url) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-5">
        <h1 className="font-serif text-3xl tracking-tight">Open an article</h1>
        <p className="mt-2 mb-6 text-fg-muted">Paste a URL to start reading.</p>
        <UrlForm />
      </main>
    );
  }

  return (
    <div
      data-reader-theme={hydrated ? theme : "paper"}
      className="min-h-dvh bg-bg text-fg"
      style={{ ["--reader-size" as string]: SIZE_MAP[hydrated ? fontSize : "md"] }}
    >
      <ReaderToolbar
        site={site}
        sourceLabel={
          articleQuery.isPending
            ? "Opening…"
            : article
              ? article.sourceLabel
              : "Could not open"
        }
        speaking={speaking}
        onToggleSpeak={toggleSpeak}
      />

      <main className="mx-auto grid w-full max-w-5xl gap-8 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:items-start lg:px-6 lg:py-10">
        <div className="min-w-0">
          {articleQuery.isPending ? <ReaderSkeleton /> : null}

          {articleQuery.isError ? (
            <div className="rounded-2xl bg-bg-elevated p-6 shadow-[var(--shadow-border)]">
              <h1 className="font-serif text-3xl tracking-tight">Could not open that page</h1>
              <p className="mt-3 text-fg-muted">
                {articleQuery.error instanceof Error
                  ? articleQuery.error.message
                  : "The live page and public archives were both unavailable."}
              </p>
              <div className="mt-6">
                <UrlForm initial={url} size="sm" />
              </div>
              <Button variant="ghost" className="mt-3" asChild>
                <Link to="/">Back home</Link>
              </Button>
            </div>
          ) : null}

          {article ? (
            <article>
              {article.restricted ? (
                <p className="mb-5 rounded-xl bg-bg-subtle px-4 py-3 text-sm text-fg-muted">
                  This looks partial. The publisher may gate the rest, and no fuller public
                  snapshot was available.
                </p>
              ) : null}
              <p className="text-sm font-medium tracking-wide text-accent uppercase">
                {site}
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-[1.12] tracking-[-0.03em] sm:text-5xl">
                {article.title}
              </h1>
              <p className="mt-4 text-sm text-fg-muted">
                {article.byline ? <span>{article.byline}</span> : null}
                {article.byline ? <span className="mx-1.5">·</span> : null}
                {readingTime(article.wordCount)}
                <span className="mx-1.5">·</span>
                {article.wordCount.toLocaleString()} words
              </p>
              <div
                className="article-body mt-10 max-w-prose"
                dangerouslySetInnerHTML={{ __html: article.contentHtml }}
              />
              <p className="mt-12 max-w-prose text-xs leading-relaxed text-fg-subtle">
                Original:{" "}
                <a
                  href={article.canonicalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  {article.canonicalUrl}
                </a>
                . Vellum is a reader, not a login bypass.
              </p>
            </article>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-20">
          {article ? (
            <>
              <Briefing
                briefing={briefing}
                loading={briefLoading}
                error={briefError}
                onRetry={() => {
                  setBriefError(null);
                  setBriefLoading(true);
                  void briefArticleFn({
                    data: { title: article.title, text: article.textContent },
                  }).then((result) => {
                    setBriefLoading(false);
                    if (!result.ok) setBriefError(result.error);
                    else {
                      setBriefing(result.briefing);
                      saveCachedBrief(article.canonicalUrl, result.briefing);
                    }
                  });
                }}
              />
              <AskPanel title={article.title} text={article.textContent} />
            </>
          ) : articleQuery.isPending ? (
            <div className="h-64 animate-pulse rounded-2xl bg-bg-subtle" />
          ) : null}
        </div>
      </main>
    </div>
  );
}

function ReaderSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-3 w-24 rounded bg-bg-subtle" />
      <div className="h-10 w-5/6 rounded bg-bg-subtle" />
      <div className="h-10 w-3/5 rounded bg-bg-subtle" />
      <div className="h-4 w-40 rounded bg-bg-subtle" />
      <div className="mt-8 space-y-3">
        <div className="h-4 w-full rounded bg-bg-subtle" />
        <div className="h-4 w-full rounded bg-bg-subtle" />
        <div className="h-4 w-4/5 rounded bg-bg-subtle" />
        <div className="h-4 w-full rounded bg-bg-subtle" />
        <div className="h-4 w-2/3 rounded bg-bg-subtle" />
      </div>
    </div>
  );
}
