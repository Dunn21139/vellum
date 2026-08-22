import { ArrowUp, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { ChatTurn } from "@/lib/article/types";
import { askArticleFn } from "@/lib/article/actions";
import { cn } from "@/lib/utils";

export function AskPanel({ title, text }: { title: string; text: string }) {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const q = question.trim();
    if (!q || pending) return;
    setQuestion("");
    setError(null);
    const nextHistory: ChatTurn[] = [...turns, { role: "user", content: q }];
    setTurns(nextHistory);
    setPending(true);
    const result = await askArticleFn({
      data: { title, text, question: q, history: turns },
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setTurns([...nextHistory, { role: "assistant", content: result.answer }]);
  }

  return (
    <section className="rounded-2xl bg-bg-elevated p-5 shadow-[var(--shadow-border)] sm:p-6">
      <div className="flex items-center gap-2 text-sm font-medium tracking-wide text-accent uppercase">
        <MessageCircle className="size-3.5" />
        Ask the article
      </div>
      <p className="mt-2 text-sm text-fg-muted">Questions stay grounded in this page. Nothing is sent except the text you already opened.</p>

      {turns.length > 0 ? (
        <ol className="mt-4 space-y-3">
          {turns.map((turn, index) => (
            <li
              key={`${turn.role}-${index}`}
              className={cn(
                "rounded-xl px-3.5 py-2.5 text-sm leading-relaxed",
                turn.role === "user"
                  ? "ml-8 bg-accent text-accent-fg"
                  : "mr-4 bg-bg-subtle text-fg",
              )}
            >
              {turn.content}
            </li>
          ))}
          {pending ? (
            <li className="mr-4 animate-pulse rounded-xl bg-bg-subtle px-3.5 py-2.5 text-sm text-fg-muted">
              Thinking…
            </li>
          ) : null}
        </ol>
      ) : null}

      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}

      <form onSubmit={submit} className="mt-4 flex items-end gap-2">
        <label className="sr-only" htmlFor="ask-article">
          Ask a question
        </label>
        <textarea
          id="ask-article"
          rows={2}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="What is the author's main claim?"
          className="min-h-11 flex-1 resize-none rounded-xl bg-bg px-3 py-2.5 text-sm shadow-[var(--shadow-border)] placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void submit(event);
            }
          }}
        />
        <Button type="submit" size="icon" disabled={pending || !question.trim()} aria-label="Send question">
          <ArrowUp className="size-4" />
        </Button>
      </form>
    </section>
  );
}
