import type { Language } from "./i18n/types";

const locales: Record<Language, string> = { ar: "ar-SA", en: "en-GB", id: "id-ID", ur: "ur-PK", tr: "tr-TR", fr: "fr-FR" };

export function formatTime(minutes: number): string {
  const safe = Math.max(0, Math.floor(minutes));
  return `${String(Math.floor(safe / 60) % 24).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

export function formatDate(date: string, language: Language, hijri = false): string {
  const value = new Date(`${date}T12:00:00Z`);
  return new Intl.DateTimeFormat(locales[language], {
    calendar: hijri ? "islamic-umalqura" : "gregory",
    numberingSystem: "latn",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Riyadh",
  }).format(value).replace(/ʻ/g, "’");
}

export function formatDuration(totalMinutes: number, hoursText: (hours: number, minutes: number) => string, minutesText: (minutes: number) => string): string {
  const minutes = Math.max(0, Math.floor(totalMinutes));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours > 0 ? hoursText(hours, rest) : minutesText(rest);
}
