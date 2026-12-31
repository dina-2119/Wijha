import { ar } from "./ar";
import { en } from "./en";
import { id } from "./id";
import { ur } from "./ur";
import { tr } from "./tr";
import { fr } from "./fr";
import type { Language, TranslationKey } from "./types";

export const dictionaries = { ar, en, id, ur, tr, fr };
export const languages: { code: Language; native: string }[] = [
  { code: "ar", native: "العربية" },
  { code: "en", native: "English" },
  { code: "id", native: "Bahasa Indonesia" },
  { code: "ur", native: "اردو" },
  { code: "tr", native: "Türkçe" },
  { code: "fr", native: "Français" },
];
export const rtlLanguages: Language[] = ["ar", "ur"];

export function translate(language: Language, key: TranslationKey, params?: Record<string, string | number>): string {
  let value: string = dictionaries[language][key];
  if (params) {
    for (const [name, replacement] of Object.entries(params)) value = value.replaceAll(`{${name}}`, String(replacement));
  }
  return value;
}
