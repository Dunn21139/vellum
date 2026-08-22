import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ReaderTheme = "paper" | "sepia" | "ink";
export type FontSize = "sm" | "md" | "lg" | "xl";

type PrefsState = {
  theme: ReaderTheme;
  fontSize: FontSize;
  setTheme: (theme: ReaderTheme) => void;
  setFontSize: (size: FontSize) => void;
};

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      theme: "paper",
      fontSize: "md",
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
    }),
    { name: "vellum:prefs" },
  ),
);
