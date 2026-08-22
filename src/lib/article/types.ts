export type ArticleSource = "live" | "archive" | "reader";

export type FetchedArticle = {
  url: string;
  canonicalUrl: string;
  title: string;
  byline: string | null;
  excerpt: string;
  siteName: string;
  contentHtml: string;
  textContent: string;
  wordCount: number;
  source: ArticleSource;
  sourceLabel: string;
  published: string | null;
  leadImage: string | null;
  restricted: boolean;
};

export type ArticleBriefing = {
  tldr: string;
  takeaways: string[];
  summary: string;
};

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};
