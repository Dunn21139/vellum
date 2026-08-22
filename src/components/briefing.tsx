import { LoaderCircle, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import type { ArticleBriefing } from "@/lib/article/types";
import { hasTipJar } from "@/lib/support";

export function Briefing({
  briefing,
  loading,
  error,
  onRetry,
}: {
  briefing: ArticleBriefing | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <aside className="rounded-2xl bg-bg-elevated p-5 shadow-[var(--shadow-border)] sm:p-6">
      <div className="flex items-center gap-2 text-sm font-medium tracking-wide text-accent uppercase">
        <Sparkles className="size-3.5" />
        Briefing
      </div>

      {loading && !briefing ? (
        <div className="mt-4 flex items-center gap-2 text-sm text-fg-muted">
          <LoaderCircle className="size-4 animate-spin" />
          Reading the piece…
        </div>
      ) : null}

      {error && !briefing ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-fg-muted">{error}</p>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : null}

      {briefing ? (
        <div className="mt-4 space-y-4">
          <p className="font-serif text-lg leading-snug tracking-tight text-fg">{briefing.tldr}</p>
          {briefing.takeaways.length > 0 ? (
            <ul className="space-y-2">
              {briefing.takeaways.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {briefing.summary ? (
            <p className="text-sm leading-relaxed text-fg-muted">{briefing.summary}</p>
          ) : null}
          <p className="text-xs text-fg-subtle">
            Briefings cost a little to run.{" "}
            <Link to="/support" className="underline underline-offset-2 hover:text-fg">
              {hasTipJar() ? "Leave a tip" : "Support Vellum"}
            </Link>
          </p>
        </div>
      ) : null}
    </aside>
  );
}
