import type { ArticleSource } from "@/lib/article/types";

export type HistoryItem = {
  url: string;
  title: string;
  siteName: string;
  excerpt: string;
  source: ArticleSource;
  wordCount: number;
  savedAt: number;
};

const KEY = "vellum:history";
const MAX = 40;

function read(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadHistory(): HistoryItem[] {
  return read();
}

export function saveHistoryItem(item: Omit<HistoryItem, "savedAt">) {
  const next = [
    { ...item, savedAt: Date.now() },
    ...read().filter((entry) => entry.url !== item.url),
  ].slice(0, MAX);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function removeHistoryItem(url: string) {
  const next = read().filter((entry) => entry.url !== url);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function clearHistory() {
  localStorage.removeItem(KEY);
  return [] as HistoryItem[];
}

const BRIEF_PREFIX = "vellum:brief:";

export function loadCachedBrief(url: string) {
  try {
    const raw = localStorage.getItem(BRIEF_PREFIX + url);
    return raw ? (JSON.parse(raw) as { tldr: string; takeaways: string[]; summary: string }) : null;
  } catch {
    return null;
  }
}

export function saveCachedBrief(
  url: string,
  brief: { tldr: string; takeaways: string[]; summary: string },
) {
  try {
    localStorage.setItem(BRIEF_PREFIX + url, JSON.stringify(brief));
  } catch {
    // quota
  }
}
