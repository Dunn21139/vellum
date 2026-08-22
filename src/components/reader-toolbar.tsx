import {
  ArrowLeft,
  Minus,
  Pause,
  Play,
  Plus,
  Type,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePrefs, type FontSize, type ReaderTheme } from "@/lib/prefs";

const THEMES: { id: ReaderTheme; label: string }[] = [
  { id: "paper", label: "Paper" },
  { id: "sepia", label: "Sepia" },
  { id: "ink", label: "Ink" },
];

const SIZES: FontSize[] = ["sm", "md", "lg", "xl"];

export function ReaderToolbar({
  site,
  sourceLabel,
  speaking,
  onToggleSpeak,
}: {
  site: string;
  sourceLabel: string;
  speaking: boolean;
  onToggleSpeak: () => void;
}) {
  const theme = usePrefs((s) => s.theme);
  const fontSize = usePrefs((s) => s.fontSize);
  const setTheme = usePrefs((s) => s.setTheme);
  const setFontSize = usePrefs((s) => s.setFontSize);
  const sizeIndex = SIZES.indexOf(fontSize);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-3 py-2.5 sm:px-6">
        <Button variant="ghost" size="icon-sm" asChild>
          <Link to="/" aria-label="Back to home">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-fg">{site}</p>
          <p className="truncate text-xs text-fg-muted">{sourceLabel}</p>
        </div>
        <div className="hidden items-center rounded-lg bg-bg-subtle p-0.5 sm:flex">
          {THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTheme(item.id)}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150",
                theme === item.id ? "bg-bg-elevated text-fg shadow-[var(--shadow-border)]" : "text-fg-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center rounded-lg bg-bg-subtle">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Smaller text"
            disabled={sizeIndex <= 0}
            onClick={() => setFontSize(SIZES[Math.max(0, sizeIndex - 1)]!)}
          >
            <Minus className="size-3.5" />
          </Button>
          <Type className="size-3.5 text-fg-muted" />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Larger text"
            disabled={sizeIndex >= SIZES.length - 1}
            onClick={() => setFontSize(SIZES[Math.min(SIZES.length - 1, sizeIndex + 1)]!)}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={onToggleSpeak}
          className="hidden sm:inline-flex"
        >
          {speaking ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          {speaking ? "Pause" : "Listen"}
        </Button>
        <Button variant="ghost" size="icon-sm" className="sm:hidden" onClick={onToggleSpeak} aria-label={speaking ? "Pause" : "Listen"}>
          {speaking ? <Pause className="size-4" /> : <Play className="size-4" />}
        </Button>
      </div>
    </header>
  );
}
