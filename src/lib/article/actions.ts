import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { openArticle } from "./fetch";
import { answerArticle, briefArticle } from "./ai";
import type { ChatTurn } from "./types";

const urlInput = z.object({
  url: z.string().min(8).max(2048),
});

export const fetchArticleFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => urlInput.parse(input))
  .handler(async ({ data }) => {
    try {
      const article = await openArticle(data.url);
      return { ok: true as const, article };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "Could not open that article.",
      };
    }
  });

export const briefArticleFn = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        title: z.string().max(500),
        text: z.string().max(80_000),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    return briefArticle(data);
  });

export const askArticleFn = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        title: z.string().max(500),
        text: z.string().max(80_000),
        question: z.string().min(2).max(800),
        history: z
          .array(
            z.object({
              role: z.enum(["user", "assistant"]),
              content: z.string().max(4000),
            }),
          )
          .max(8),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    return answerArticle(data as { title: string; text: string; question: string; history: ChatTurn[] });
  });
