import type { ArticleBriefing, ChatTurn } from "./types";

const MODEL = "grok-4.5";

function apiKey() {
  return process.env.XAI_API_KEY;
}

async function chat(messages: { role: string; content: string }[], maxTokens: number) {
  const key = apiKey();
  if (!key) {
    return { ok: false as const, error: "AI is not available in this environment." };
  }

  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.3,
      max_tokens: maxTokens,
      messages,
    }),
  });

  if (!res.ok) {
    return { ok: false as const, error: `Briefing is unavailable right now (${res.status}).` };
  }

  const body = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = body.choices?.[0]?.message?.content?.trim() ?? "";
  if (!text) return { ok: false as const, error: "The model returned an empty reply." };
  return { ok: true as const, text };
}

function clipArticle(text: string, limit = 18_000) {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit)}\n\n[Article truncated for length.]`;
}

function parseBriefing(raw: string): ArticleBriefing {
  const fence = raw.match(/\{[\s\S]*\}/);
  const jsonText = fence ? fence[0] : raw;
  try {
    const parsed = JSON.parse(jsonText) as Partial<ArticleBriefing>;
    const takeaways = Array.isArray(parsed.takeaways)
      ? parsed.takeaways.map(String).filter(Boolean).slice(0, 6)
      : [];
    return {
      tldr: String(parsed.tldr || "").trim() || raw.slice(0, 280),
      takeaways: takeaways.length ? takeaways : [raw.slice(0, 180)],
      summary: String(parsed.summary || "").trim() || raw,
    };
  } catch {
    const lines = raw
      .split("\n")
      .map((line) => line.replace(/^[\s*-]+\s*/, "").trim())
      .filter(Boolean);
    return {
      tldr: lines[0] ?? raw.slice(0, 280),
      takeaways: lines.slice(1, 5),
      summary: raw,
    };
  }
}

export async function briefArticle(input: { title: string; text: string }) {
  const result = await chat(
    [
      {
        role: "system",
        content:
          "You brief news and essays for a reading app. Be accurate, concise, and grounded only in the provided article. Never invent facts. Return strict JSON with keys tldr (1-2 sentences), takeaways (3-5 short bullets), summary (2 short paragraphs).",
      },
      {
        role: "user",
        content: `Title: ${input.title}\n\nArticle:\n${clipArticle(input.text)}`,
      },
    ],
    700,
  );

  if (!result.ok) return result;
  return { ok: true as const, briefing: parseBriefing(result.text) };
}

export async function answerArticle(input: {
  title: string;
  text: string;
  question: string;
  history: ChatTurn[];
}) {
  const prior = input.history.slice(-6).map((turn) => ({
    role: turn.role,
    content: turn.content,
  }));

  const result = await chat(
    [
      {
        role: "system",
        content:
          "You answer questions about one article. Use only that article. If the answer is not in the text, say so. Quote briefly when useful. Keep replies under 180 words unless asked for more.",
      },
      {
        role: "user",
        content: `Article title: ${input.title}\n\nArticle:\n${clipArticle(input.text, 16_000)}`,
      },
      ...prior,
      { role: "user", content: input.question },
    ],
    500,
  );

  if (!result.ok) return result;
  return { ok: true as const, answer: result.text };
}
