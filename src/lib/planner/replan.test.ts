import { describe, expect, it } from "vitest";
import { defaultProfile } from "../defaults";
import { dictionaries } from "../i18n";
import { detectTopic } from "../../services/assistant";
import { buildJourney, replan } from "./index";
import type { DayPlan, TripProfile } from "./types";

const NOW = 460;
const day = (profile: Partial<TripProfile> = {}): DayPlan => {
  const plans = buildJourney({ ...defaultProfile, ...profile });
  return plans["8"] ?? plans["1"]!;
};
const expectClean = (before: DayPlan, after: DayPlan) => {
  const items = after.activities.filter((item) => !item.deferred).sort((a, b) => a.start - b.start);
  items.forEach((item, index) => { const next = items[index + 1]; if (next) expect(item.start + item.duration).toBeLessThanOrEqual(next.start); });
  before.activities.filter((item) => item.kind === "fixed").forEach((item) => expect(after.activities.find((entry) => entry.id === item.id)?.start).toBe(item.start));
  const at = (id: string) => after.activities.find((item) => item.id === id)!;
  expect(at("gathering").start + at("gathering").duration).toBe(at("bus").start);
  if (after.activities.some((item) => item.id === "rest" && !item.deferred)) expect(at("rest").start + at("rest").duration).toBeLessThanOrEqual(at("gathering").start);
  expect(at("bag").start + at("bag").duration).toBeLessThanOrEqual(at("gathering").start);
};

describe("replan", () => {
  it("returns the original plan for no shift", () => { const plan = day(); expect(replan(plan, 0, NOW).plan).toEqual(plan); });
  it.each([-45, 45])("finds a clean plan for %i minutes", (shift) => { const plan = day(); const result = replan(plan, shift, NOW); expect(result.ok).toBe(true); expectClean(plan, result.plan); });
  it("reports the conflict caused by an earlier bus", () => expect(replan(day(), -45, NOW).conflicts.length).toBeGreaterThan(0));
  it("keeps the longer lead for wheelchair users", () => { const plan = day({ wheelchair: true }); const result = replan(plan, -45, NOW); expect(result.ok).toBe(true); expectClean(plan, result.plan); expect(result.plan.activities.find((item) => item.id === "gathering")?.duration).toBe(35); });
  it("refuses 90 minutes earlier: it hits the fixed briefing", () => { const plan = day(); const result = replan(plan, -90, NOW); expect(result.ok).toBe(false); expect(result.reasonKey).toBe("reasonFixedConflict"); expect(result.plan).toEqual(plan); });
  it("refuses 135 minutes later: it hits the fixed Dhuhr slot", () => expect(replan(day(), 135, NOW).ok).toBe(false));
  it("every profile and shift gives a clean plan or an honest refusal", () => {
    for (const tripType of ["hajj", "umrah", "visit"] as const) for (const mobility of ["easy", "slow", "help"] as const) for (const restPreference of ["light", "more"] as const) for (const shift of [-90, -45, 0, 45, 90, 135]) {
      const plan = day({ tripType, mobility, restPreference }); expectClean(plan, plan);
      const result = replan(plan, shift, NOW); if (result.ok) expectClean(plan, result.plan); else expect(result.plan).toEqual(plan);
    }
  });
});
describe("languages and assistant safety", () => {
  it("has no empty string and the same placeholders in every language", () => { const holes = (value: string) => [...value.matchAll(/\{\w+\}/g)].map(String).sort(); for (const dictionary of Object.values(dictionaries)) for (const [key, value] of Object.entries(dictionary)) { expect(value.trim(), key).not.toBe(""); expect(holes(value), key).toEqual(holes(dictionaries.ar[key as keyof typeof dictionaries.ar])); } });
  it.each([["ما حكم تأخير الرمي؟", "religious"], ["أشعر بدوخة وألم", "medical"], ["When is the bus?", "bus"], ["Otobüs ne zaman?", "bus"], ["متى الحافلة", "bus"], ["what is the weather", "unknown"]])("routes %s", (question, topic) => expect(detectTopic(question)).toBe(topic));
});
