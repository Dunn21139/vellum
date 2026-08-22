import { createFileRoute, Link } from "@tanstack/react-router";
import { Archive, AudioLines, Highlighter, Newspaper } from "lucide-react";
import { useEffect, useState } from "react";
import { HistoryList } from "@/components/history-list";
import { InstallButton } from "@/components/install-button";
import { SiteHeader } from "@/components/site-header";
import { UrlForm } from "@/components/url-form";
import { clearHistory, loadHistory, removeHistoryItem, type HistoryItem } from "@/lib/history";
import { hasTipJar } from "@/lib/support";

export const Route = createFileRoute("/")({ component: Home });

const SAMPLES = [
  {
    label: "Paul Graham",
    url: "https://paulgraham.com/greatwork.html",
  },
  {
    label: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Paper",
  },
  {
    label: "Wait But Why",
    url: "https://waitbutwhy.com/2014/05/fermi-paradox.html",
  },
];

const FEATURES = [
  {
    icon: Newspaper,
    title: "Clean reader",
    body: "Clutter, popups, and chrome fall away. Just the article, set in a serif meant for long sitting.",
  },
  {
    icon: Archive,
    title: "Public archives",
    body: "If the live page is gated or thin, Vellum looks for an Internet Archive or archive.today snapshot, then a public reader copy.",
  },
  {
    icon: Highlighter,
    title: "AI briefing",
    body: "A short TL;DR, the takeaways, and a grounded Q&A — so you can decide if the piece is worth the hour.",
  },
  {
    icon: AudioLines,
    title: "Listen in place",
    body: "Have the article read aloud from the page. No extra tab, no extra account.",
  },
];

function Home() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  return (
    <main className="relative min-h-dvh overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--color-accent)_8%,transparent),transparent_62%)]"
      />
      <SiteHeader kicker="A quieter way to read the web" />

      <section className="relative mx-auto flex w-full max-w-3xl flex-col px-5 pb-16 pt-10 sm:px-8 sm:pt-16">
        <div className="stagger-in">
          <p className="text-sm font-medium tracking-[0.18em] text-accent uppercase">
            Reader + briefing
          </p>
          <h1 className="mt-4 font-serif text-5xl leading-[1.05] tracking-[-0.03em] text-fg sm:text-6xl md:text-7xl">
            The web, as it was meant to be read.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg-muted sm:text-xl">
            Paste a link. Vellum fetches a clean copy from the live page or a public archive,
            then writes a short briefing so you can read with intent.
          </p>
          <div className="mt-10">
            <UrlForm />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-muted">
            <span>Try</span>
            {SAMPLES.map((sample) => (
              <Link
                key={sample.url}
                to="/read"
                search={{ url: sample.url }}
                className="rounded-full bg-bg-subtle px-3 py-1.5 text-fg transition-colors duration-150 hover:bg-accent hover:text-accent-fg"
              >
                {sample.label}
              </Link>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <InstallButton variant="hero" />
            <Link
              to="/support"
              className="text-sm font-medium text-fg-muted underline-offset-4 hover:text-fg hover:underline"
            >
              {hasTipJar() ? "Leave a tip" : "How support works"}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-5xl gap-3 px-5 pb-16 sm:grid-cols-2 sm:px-8">
        {FEATURES.map((feature) => (
          <article
            key={feature.title}
            className="rounded-2xl bg-bg-elevated p-6 shadow-[var(--shadow-border)]"
          >
            <feature.icon className="size-5 text-accent" />
            <h2 className="mt-4 font-serif text-xl tracking-tight">{feature.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{feature.body}</p>
          </article>
        ))}
      </section>

      <div className="px-5 pb-20 sm:px-8">
        <HistoryList
          items={history}
          onRemove={(url) => setHistory(removeHistoryItem(url))}
          onClear={() => setHistory(clearHistory())}
        />
      </div>

      <footer className="mx-auto max-w-5xl px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-sm text-fg-subtle sm:px-8">
        Vellum uses the live page first, then public web archives (Internet Archive,
        archive.today). It does not log into subscriptions, break DRM, or unlock paid video.
      </footer>
    </main>
  );
}
