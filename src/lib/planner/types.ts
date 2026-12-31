import type { Language, TranslationKey } from "../i18n/types";

export type TripType = "hajj" | "umrah" | "visit";
export type Mobility = "easy" | "slow" | "help";
export type RestPreference = "light" | "balanced" | "more";
export type SupportNeed = "hearing" | "vision" | "companion" | "largeText" | "medication";
export type Interest = "history" | "rites" | "landmarks" | "culture";
export type ActivityKind = "fixed" | "flexible" | "anchored";
export type Priority = "high" | "normal" | "low";

export interface TripProfile {
  tripType: TripType;
  arrivalDate: string;
  departureDate: string;
  destinations: string[];
  ageGroup: "18-30" | "31-50" | "51-65" | "66+";
  mobility: Mobility;
  wheelchair: boolean;
  accessibleRoutes: boolean;
  restPreference: RestPreference;
  supportNeeds: SupportNeed[];
  campaignSchedule: "sample";
  accommodation: "sample";
  interests: Interest[];
}

export interface Activity {
  id: string;
  titleKey: TranslationKey;
  placeKey: TranslationKey;
  start: number;
  duration: number;
  minDuration: number;
  kind: ActivityKind;
  earliest: number;
  latest: number;
  priority: Priority;
  optional: boolean;
  after?: string;
  before?: string;
  accessible?: boolean;
  deferred?: boolean;
}

export interface DayPlan {
  day: number;
  date: string;
  stageKey: TranslationKey;
  activities: Activity[];
  busShift: number;
  sample: boolean;
}

export interface PlanChange {
  id: string;
  from: { start: number; duration: number };
  to: { start: number; duration: number };
  type: "moved" | "shortened" | "deferred" | "unchanged";
  reasonKey: TranslationKey;
  params?: Record<string, string | number>;
}

export interface PlanConflict {
  activityIds: string[];
  reasonKey: TranslationKey;
  activityKey?: TranslationKey;
}

export interface ReplanResult {
  ok: boolean;
  plan: DayPlan;
  conflicts: PlanConflict[];
  changes: PlanChange[];
  summary: { moved: number; shortened: number; deferred: number };
  reasonKey?: TranslationKey | undefined;
  reasonParams?: Record<string, string | number>;
}

export interface Session {
  name: string;
  email: string;
  judge: boolean;
}

export interface ChangeNotification {
  id: string;
  createdAt: string;
  day: number;
  shift: number;
  changes: PlanChange[];
  read: boolean;
}

export interface MemoryEntry {
  id: string;
  note: string;
  date: string;
  stageKey: TranslationKey;
  photoId?: string;
  assetUrl?: string;
  sample?: boolean;
}

export interface WijhaState {
  language: Language;
  languageChosen: boolean;
  session: Session | null;
  profile: TripProfile | null;
  plans: Record<string, DayPlan>;
  originalPlans: Record<string, DayPlan>;
  notifications: ChangeNotification[];
  memories: MemoryEntry[];
  fontScale: 100 | 115 | 130;
  notificationsEnabled: boolean;
  clockEpoch: number;
}
