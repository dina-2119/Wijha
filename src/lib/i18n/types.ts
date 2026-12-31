import type { ar } from "./ar";

export type TranslationKey = keyof typeof ar;
export type Dictionary = Record<TranslationKey, string>;
export type Language = "ar" | "en" | "id" | "ur" | "tr" | "fr";
