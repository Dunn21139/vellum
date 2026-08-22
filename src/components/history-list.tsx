import { Link } from "@tanstack/react-router";
import { Clock3, Trash2 } from "lucide-react";
import { formatRelative, hostnameOf, readingTime } from "@/lib/utils";
import type { HistoryItem } from "@/lib/history";
import { Button } from "@/components/ui/button";

export function HistoryList({
  items,
  onRemove,
  onClear,
}: {
  items: HistoryItem[];
  onRemove: (url: string) => void;
  onClear: () => void;
}) {
  if (items.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-medium tracking-wide text-fg-muted uppercase">
          <Clock3 className="size-3.5" />
          Recent
        </h2>
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          Clear
        </Button>
      </div>
      <ul className="divide-y divide-border rounded-2xl bg-bg-elevated shadow-[var(--shadow-border)]">
        {items.map((item) => (
          <li key={item.url} className="group flex items-stretch gap-2 pr-2">
            <Link
              to="/read"
              search={{ url: item.url }}
              className="min-w-0 flex-1 px-5 py-4 transition-colors duration-150 hover:bg-bg-subtle/60"
            >
              <p className="truncate font-serif text-lg font-medium tracking-tight text-fg">
                {item.title}
              </p>
              <p className="mt-1 text-sm text-fg-muted">
                {item.siteName || hostnameOf(item.url)}
                <span className="mx-1.5 text-fg-subtle">·</span>
                {readingTime(item.wordCount)}
                <span className="mx-1.5 text-fg-subtle">·</span>
                {formatRelative(item.savedAt)}
              </p>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="mt-3 shrink-0 text-fg-subtle opacity-70 hover:text-fg sm:opacity-0 sm:group-hover:opacity-100"
              onClick={() => onRemove(item.url)}
              aria-label={`Remove ${item.title}`}
            >
              <Trash2 className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
