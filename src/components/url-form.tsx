import { useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeInputUrl } from "@/lib/utils";

export function UrlForm({
  initial = "",
  size = "lg",
}: {
  initial?: string;
  size?: "lg" | "sm";
}) {
  const navigate = useNavigate();
  const [value, setValue] = useState(initial);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const url = normalizeInputUrl(value);
    if (!url) return;
    void navigate({ to: "/read", search: { url } });
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
      <label className="sr-only" htmlFor="article-url">
        Article URL
      </label>
      <Input
        id="article-url"
        type="url"
        inputMode="url"
        autoComplete="url"
        placeholder="Paste an article URL"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className={size === "lg" ? "h-14 rounded-2xl px-5 text-base sm:text-lg" : undefined}
      />
      <Button
        type="submit"
        size={size === "lg" ? "lg" : "default"}
        className={size === "lg" ? "h-14 rounded-2xl px-6 sm:min-w-36" : "sm:min-w-28"}
      >
        Open
        <ArrowRight className="size-4" />
      </Button>
    </form>
  );
}
