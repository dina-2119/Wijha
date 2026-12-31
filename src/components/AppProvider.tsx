import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { defaultProfile } from "../lib/defaults";
import { buildJourney } from "../lib/planner";
import type { ChangeNotification, DayPlan, MemoryEntry, ReplanResult, Session, TripProfile, WijhaState } from "../lib/planner/types";
import { clearPhotos, deletePhoto } from "../lib/memory-db";
import { rtlLanguages, translate } from "../lib/i18n";
import type { Language, TranslationKey } from "../lib/i18n/types";
import { photos } from "../data/photos";

const LOCAL_KEY = "wijha-state-v1";
const JUDGE_KEY = "wijha-judge-session-v1";

function emptyState(): WijhaState {
  return { language: "ar", languageChosen: false, session: null, profile: null, plans: {}, originalPlans: {}, notifications: [], memories: [], fontScale: 100, notificationsEnabled: true, clockEpoch: 0 };
}

const judgeName = (language: Language) => (rtlLanguages.includes(language) ? "محمد" : "Mohammed");

function seedMemories(): MemoryEntry[] {
  return [
    { id: "sample-mina", note: "", date: "2027-05-14", stageKey: "stageMina", assetUrl: photos.mina, sample: true },
    { id: "sample-arafat", note: "", date: "2027-05-15", stageKey: "stageArafat", assetUrl: photos.arafat, sample: true },
    { id: "sample-haram", note: "", date: "2027-05-16", stageKey: "stageMakkah", assetUrl: photos.haram, sample: true },
  ];
}

function readState(storage: Storage, key: string): WijhaState | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WijhaState>;
    return { ...emptyState(), ...parsed };
  } catch {
    return null;
  }
}

interface AppContextValue {
  state: WijhaState;
  hydrated: boolean;
  nowMinutes: number;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  setLanguage: (language: Language) => void;
  signIn: (name: string, email: string) => void;
  startJudge: () => void;
  signOut: () => void;
  setProfile: (profile: TripProfile) => void;
  updateProfile: (profile: TripProfile) => void;
  setFontScale: (scale: 100 | 115 | 130) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  updateAccount: (name: string, email: string) => void;
  acceptPlan: (day: number, result: ReplanResult, shift: number) => void;
  resetPlan: (day: number) => void;
  markNotificationsRead: () => void;
  addMemory: (memory: MemoryEntry) => void;
  updateMemory: (memory: MemoryEntry) => void;
  deleteMemory: (id: string) => void;
  deleteAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WijhaState>(emptyState);
  const [hydrated, setHydrated] = useState(false);
  const [nowMinutes, setNowMinutes] = useState(460);
  const localState = useRef<WijhaState>(emptyState());

  useEffect(() => {
    const local = readState(localStorage, LOCAL_KEY) ?? emptyState();
    const judge = readState(sessionStorage, JUDGE_KEY);
    // A new visit restarts the demo clock at 07:40.
    if (local.clockEpoch && Date.now() - local.clockEpoch > 6 * 3600000) local.clockEpoch = Date.now();
    localState.current = local;
    setState(judge ?? local);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (state.session?.judge) {
      sessionStorage.setItem(JUDGE_KEY, JSON.stringify(state));
    } else {
      localState.current = state;
      localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
    }
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.lang = state.language;
    document.documentElement.dir = rtlLanguages.includes(state.language) ? "rtl" : "ltr";
    document.documentElement.style.fontSize = `${state.fontScale}%`;
  }, [state.language, state.fontScale]);

  useEffect(() => {
    if (!hydrated || !state.clockEpoch) return;
    const update = () => setNowMinutes(Math.min(1439, 460 + Math.floor((Date.now() - state.clockEpoch) / 60000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [hydrated, state.clockEpoch]);

  const setLanguage = useCallback((language: Language) => setState((previous) => ({ ...previous, language, languageChosen: true, session: previous.session?.judge ? { ...previous.session, name: judgeName(language) } : previous.session })), []);
  const signIn = useCallback((name: string, email: string) => {
    setState((previous) => ({ ...previous, session: { name, email, judge: false }, clockEpoch: previous.clockEpoch || Date.now() }));
  }, []);
  const startJudge = useCallback(() => {
    const profile = { ...defaultProfile, supportNeeds: ["companion"] as TripProfile["supportNeeds"] };
    const plans = buildJourney(profile);
    setState((previous) => ({
      ...emptyState(),
      language: previous.language,
      languageChosen: true,
      session: { name: judgeName(previous.language), email: "judge@wijha.local", judge: true },
      profile,
      plans,
      originalPlans: JSON.parse(JSON.stringify(plans)) as Record<string, DayPlan>,
      memories: seedMemories(),
      clockEpoch: Date.now(),
    }));
  }, []);
  const signOut = useCallback(() => {
    setState((previous) => {
      if (previous.session?.judge) {
        sessionStorage.removeItem(JUDGE_KEY);
        previous.memories.forEach((memory) => { if (memory.photoId) void deletePhoto(memory.photoId); });
        return { ...localState.current, session: null, language: previous.language };
      }
      return { ...previous, session: null };
    });
  }, []);
  const setProfile = useCallback((profile: TripProfile) => {
    const plans = buildJourney(profile);
    setState((previous) => ({ ...previous, profile, plans, originalPlans: JSON.parse(JSON.stringify(plans)) as Record<string, DayPlan>, notifications: [], clockEpoch: Date.now(), fontScale: profile.supportNeeds.includes("largeText") ? 130 : previous.fontScale }));
  }, []);
  const updateProfile = useCallback((profile: TripProfile) => setState((previous) => ({ ...previous, profile })), []);
  const setFontScale = useCallback((fontScale: 100 | 115 | 130) => setState((previous) => ({ ...previous, fontScale })), []);
  const setNotificationsEnabled = useCallback((notificationsEnabled: boolean) => setState((previous) => ({ ...previous, notificationsEnabled })), []);
  const updateAccount = useCallback((name: string, email: string) => setState((previous) => previous.session ? { ...previous, session: { ...previous.session, name, email } } : previous), []);
  const acceptPlan = useCallback((day: number, result: ReplanResult, shift: number) => {
    setState((previous) => {
      const notification: ChangeNotification = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        day,
        shift,
        changes: result.changes.filter((change) => change.type !== "unchanged"),
        read: !previous.notificationsEnabled,
      };
      return { ...previous, plans: { ...previous.plans, [String(day)]: result.plan }, notifications: [notification, ...previous.notifications] };
    });
  }, []);
  const resetPlan = useCallback((day: number) => setState((previous) => {
    const original = previous.originalPlans[String(day)];
    return original ? { ...previous, plans: { ...previous.plans, [String(day)]: JSON.parse(JSON.stringify(original)) as DayPlan }, notifications: previous.notifications.filter((item) => item.day !== day) } : previous;
  }), []);
  const markNotificationsRead = useCallback(() => setState((previous) => ({ ...previous, notifications: previous.notifications.map((notification) => ({ ...notification, read: true })) })), []);
  const addMemory = useCallback((memory: MemoryEntry) => setState((previous) => ({ ...previous, memories: [memory, ...previous.memories] })), []);
  const updateMemory = useCallback((memory: MemoryEntry) => setState((previous) => ({ ...previous, memories: previous.memories.map((item) => item.id === memory.id ? memory : item) })), []);
  const deleteMemory = useCallback((id: string) => setState((previous) => ({ ...previous, memories: previous.memories.filter((memory) => memory.id !== id) })), []);
  const deleteAllData = useCallback(async () => {
    localStorage.removeItem(LOCAL_KEY);
    sessionStorage.removeItem(JUDGE_KEY);
    await clearPhotos();
    const next = { ...emptyState(), language: state.language };
    localState.current = next;
    setState(next);
  }, [state.language]);

  const t = useCallback((key: TranslationKey, params?: Record<string, string | number>) => translate(state.language, key, params), [state.language]);
  const value = useMemo<AppContextValue>(() => ({ state, hydrated, nowMinutes, t, setLanguage, signIn, startJudge, signOut, setProfile, updateProfile, setFontScale, setNotificationsEnabled, updateAccount, acceptPlan, resetPlan, markNotificationsRead, addMemory, updateMemory, deleteMemory, deleteAllData }), [state, hydrated, nowMinutes, t, setLanguage, signIn, startJudge, signOut, setProfile, updateProfile, setFontScale, setNotificationsEnabled, updateAccount, acceptPlan, resetPlan, markNotificationsRead, addMemory, updateMemory, deleteMemory, deleteAllData]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
