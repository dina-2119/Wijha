import type { TranslationKey } from "../lib/i18n/types";
import type { Activity } from "../lib/planner/types";
import { formatTime } from "../lib/format";

export type Topic = "next" | "bus" | "changes" | "rest" | "mina" | "arafat" | "religious" | "medical" | "unknown";
export interface AssistantContext {
  activities: Activity[];
  now: number;
  changeCount: number;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}
/** Swap LocalPrototypeProvider for a real AI provider later; the UI only knows this interface. */
export interface AssistantProvider {
  ask(question: string, context: AssistantContext, topic?: Topic): Promise<string>;
}

// Order matters: safety topics are checked first. Keywords cover ar, ur, en, id, tr, fr.
const keywords: [Topic, RegExp][] = [
  ["medical", /دواء|دوائي|ألم|مريض|مرض|طبيب|حرارة جسم|دوخة|سكري|ضغط|دوا|درد|بیمار|medicine|medication|pain|sick|ill\b|doctor|dizzy|fever|obat|sakit|dokter|pusing|ilaç|ağrı|hasta|doktor|ateş|médicament|douleur|malade|médecin|fièvre/i],
  ["religious", /فتوى|حكم|يجوز|حرام علي|حلال|فدية|كفارة|واجب|سنة|مبطل|فتویٰ|جائز|فدیہ|fatwa|ruling|allowed|permissible|haram to|obligatory|fidya|hukum|boleh|wajib|caiz|hüküm|farz|vacip|fetva|permis|obligatoire|licite/i],
  ["bus", /حافلة|باص|الحافله|بس کب|بس\b|bus|otobüs/i],
  ["changes", /تغير|تغيّر|تعديل|تبدیل|بدلا|chang|berubah|perubahan|değiş|modifi/i],
  ["rest", /راحة|أستريح|ارتاح|استراحة|آرام|\brest\b|istirahat|dinlen|repos/i],
  ["arafat", /عرفات|عرفة|عرفہ|arafa|arafah/i],
  ["mina", /منى|منیٰ|\bmina\b/i],
  ["next", /التالي|القادم|بعد ذلك|نشاط|اگلی|اگلا|next|now\b|berikut|selanjutnya|sonraki|sıradaki|prochain/i],
];
export const detectTopic = (question: string): Topic => keywords.find(([, pattern]) => pattern.test(question))?.[0] ?? "unknown";

export class LocalPrototypeProvider implements AssistantProvider {
  ask(question: string, { activities, now, changeCount, t }: AssistantContext, topic: Topic = detectTopic(question)): Promise<string> {
    const upcoming = activities.filter((item) => !item.deferred && item.start > now);
    const answer = (): string => {
      switch (topic) {
        case "next": {
          const next = upcoming[0];
          return next ? t("answerNext", { activity: t(next.titleKey), time: formatTime(next.start), place: t(next.placeKey) }) : t("noActivity");
        }
        case "bus": {
          const bus = activities.find((item) => item.id === "bus");
          return bus ? t("answerBus", { time: formatTime(bus.start) }) : t("noActivity");
        }
        case "changes": return changeCount ? t("answerChanges", { count: changeCount }) : t("answerNoChanges");
        case "rest": {
          const rest = upcoming.find((item) => item.id === "rest" || item.id === "afternoonRest");
          return rest ? t("answerRest", { activity: t(rest.titleKey), time: formatTime(rest.start) }) : t("noActivity");
        }
        case "mina": return t("answerMina");
        case "arafat": return t("answerArafat");
        case "religious": return t("answerReligious");
        case "medical": return t("answerMedical");
        default: return t("answerUnknown");
      }
    };
    return Promise.resolve(answer());
  }
}
export const assistant: AssistantProvider = new LocalPrototypeProvider();
