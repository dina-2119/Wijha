import type { TranslationKey } from "../lib/i18n/types";
import { photos } from "./photos";

export interface GuideItem { id: string; title: TranslationKey; body: TranslationKey; source: string; sourceKey: TranslationKey; image?: string }
const awareness = "https://guide.haj.gov.sa/";
const health = "https://www.moh.gov.sa/awarenessplateform/SeasonalAndFestivalHealth/Pages/HajjAndUmrahHealth.aspx";
export const guide: GuideItem[] = [
  { id: "haram", title: "haram", body: "guideHaram", source: "https://www.haj.gov.sa/Guides", sourceKey: "ministryHajj", image: photos.haram },
  { id: "mina", title: "mina", body: "guideMina", source: awareness, sourceKey: "ministryHajj", image: photos.mina },
  { id: "arafat", title: "arafat", body: "guideArafat", source: health, sourceKey: "ministryHealthGuide", image: photos.arafat },
  { id: "muzdalifah", title: "muzdalifah", body: "guideMuzdalifah", source: awareness, sourceKey: "ministryHajj" },
  { id: "jamarat", title: "jamarat", body: "guideJamarat", source: awareness, sourceKey: "ministryHajj" },
  { id: "nabawi", title: "nabawi", body: "guideNabawi", source: "https://www.haj.gov.sa/Guides", sourceKey: "ministryHajj", image: photos.nabawi },
];
