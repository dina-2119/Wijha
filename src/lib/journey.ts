import { useEffect, useState } from "react";
import { useApp } from "../components/AppProvider";
import type { TranslationKey } from "./i18n/types";
import type { Activity, DayPlan } from "./planner/types";

export type Status = "completed" | "now" | "upcoming" | "deferred";
export const statusOf = (activity: Activity, now: number, isToday = true): Status =>
  activity.deferred ? "deferred" : !isToday ? "upcoming" : activity.start + activity.duration <= now ? "completed" : activity.start <= now ? "now" : "upcoming";
export const sorted = (plan?: DayPlan | null) => [...(plan?.activities ?? [])].sort((a, b) => a.start - b.start);

const stages: Record<string, TranslationKey[]> = {
  hajj: ["stageMakkah", "stageMina", "stageArafat", "stageMuzdalifah"],
  umrah: ["stageMakkah", "stageUmrah"],
  visit: ["stageMadinah", "nabawi"],
};

/** Everything the screens need to know about "today" in the demo. */
export function useToday() {
  const { state, nowMinutes } = useApp();
  const days = Object.keys(state.plans).map(Number).sort((a, b) => a - b);
  const day = days[0] ?? 8;
  const plan = state.plans[String(day)];
  const activities = sorted(plan);
  const original = state.originalPlans[String(day)];
  const isChanged = (activity: Activity) => {
    const before = original?.activities.find((item) => item.id === activity.id);
    return Boolean(before && (before.start !== activity.start || before.duration !== activity.duration));
  };
  const bus = activities.find((item) => item.id === "bus");
  const stageList = stages[state.profile?.tripType ?? "hajj"] ?? [];
  const stageIndex = bus && nowMinutes >= bus.start + bus.duration ? 1 : 0;
  const next = activities.find((item) => !item.deferred && item.start > nowMinutes);
  return { days, day, plan, activities, original, isChanged, bus, next, stageList, stageIndex };
}

/** Seconds left until a demo-clock minute, ticking every second. */
export function useSecondsUntil(minute: number | undefined): number {
  const { state } = useApp();
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (minute === undefined) return;
    const tick = () => setLeft(Math.max(0, Math.round(minute * 60 - 460 * 60 - (Date.now() - state.clockEpoch) / 1000)));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [minute, state.clockEpoch]);
  return left;
}
