import { photos } from "./photos";
export interface PhotoCredit { id: string; title: string; author: string; licence: string; link: string; url: string }
export const photoCredits: PhotoCredit[] = [
  { id: "hero-haram", title: "The Kaaba during Hajj", author: "Adli Wahid", licence: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:The_Kaaba_during_Hajj.jpg", url: photos.haram },
  { id: "mina", title: "Mina's tents", author: "Arisdp", licence: "CC BY-SA 3.0", link: "https://commons.wikimedia.org/wiki/File:Mina%27s_tents.JPG", url: photos.mina },
  { id: "arafat", title: "Mount Arafat (Jabal ar-Raḥmah)", author: "Edibiz", licence: "CC0", link: "https://commons.wikimedia.org/wiki/File:Mount_Arafat(Jabal_ar-Ra%E1%B8%A5mah).jpg", url: photos.arafat },
  { id: "nabawi", title: "Al-Masjid An-Nabawi (Bird's Eye View)", author: "Konevi", licence: "CC0", link: "https://commons.wikimedia.org/wiki/File:Al-Masjid_An-Nabawi_(Bird%27s_Eye_View).jpg", url: photos.nabawi },
];
export const contentSources = [
  { id: "hajj-awareness", titleKey: "ministryHajj", url: "https://guide.haj.gov.sa/" },
  { id: "hajj-guides", titleKey: "ministryHajj", url: "https://www.haj.gov.sa/Guides" },
  { id: "health", titleKey: "ministryHealthGuide", url: "https://www.moh.gov.sa/awarenessplateform/SeasonalAndFestivalHealth/Pages/HajjAndUmrahHealth.aspx" },
] as const;
