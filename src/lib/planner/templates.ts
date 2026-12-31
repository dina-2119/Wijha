import type { Activity, DayPlan, TripProfile } from "./types";
import { replan } from "./replan";

const flexible = (activity: Partial<Activity> & Pick<Activity, "id" | "titleKey" | "placeKey" | "start" | "duration">): Activity => ({
  minDuration: activity.duration,
  kind: "flexible",
  earliest: 0,
  latest: 1440,
  priority: "normal",
  optional: false,
  ...activity,
});

const fixed = (activity: Partial<Activity> & Pick<Activity, "id" | "titleKey" | "placeKey" | "start" | "duration">): Activity => ({
  ...flexible(activity),
  kind: "fixed",
  ...activity,
});

export function hajjDayEight(): DayPlan {
  return {
    day: 8,
    date: "2027-05-14",
    stageKey: "stageMina",
    sample: true,
    busShift: 0,
    activities: [
      flexible({ id: "breakfast", titleKey: "breakfast", placeKey: "placeHotel", start: 405, duration: 30 }),
      fixed({ id: "briefing", titleKey: "briefing", placeKey: "placeHotel", start: 480, duration: 30 }),
      flexible({ id: "bag", titleKey: "prepareBag", placeKey: "placeHotel", start: 515, duration: 30, minDuration: 20, before: "gathering", priority: "high" }),
      flexible({ id: "rest", titleKey: "shortRest", placeKey: "placeHotel", start: 550, duration: 25, minDuration: 15, before: "gathering", optional: true }),
      flexible({ id: "gathering", titleKey: "gathering", placeKey: "placeGathering", start: 580, duration: 20, minDuration: 20, kind: "anchored", priority: "high" }),
      flexible({ id: "bus", titleKey: "busMina", placeKey: "placeBus", start: 600, duration: 50, minDuration: 50, kind: "anchored", priority: "high" }),
      flexible({ id: "arrival", titleKey: "arrivalCamp", placeKey: "placeMina", start: 660, duration: 30, minDuration: 20, after: "bus", priority: "high" }),
      fixed({ id: "dhuhr", titleKey: "dhuhr", placeKey: "placeMina", start: 740, duration: 30 }),
      flexible({ id: "lunch", titleKey: "lunch", placeKey: "placeCamp", start: 780, duration: 45, minDuration: 30, earliest: 770, latest: 900 }),
      flexible({ id: "afternoonRest", titleKey: "afternoonRest", placeKey: "placeCamp", start: 840, duration: 80, minDuration: 40 }),
      fixed({ id: "asr", titleKey: "asr", placeKey: "placeMina", start: 940, duration: 20 }),
      flexible({ id: "knowledge", titleKey: "knowledgeMina", placeKey: "placeCamp", start: 975, duration: 30, minDuration: 20, optional: true, priority: "low" }),
      fixed({ id: "meeting", titleKey: "arafahMeeting", placeKey: "placeCamp", start: 1020, duration: 40 }),
      fixed({ id: "maghrib", titleKey: "maghrib", placeKey: "placeMina", start: 1130, duration: 20 }),
      flexible({ id: "dinner", titleKey: "dinner", placeKey: "placeCamp", start: 1160, duration: 40, minDuration: 30 }),
      fixed({ id: "isha", titleKey: "isha", placeKey: "placeMina", start: 1220, duration: 20 }),
    ],
  };
}

const generalDays: Record<number, { date: string; stageKey: DayPlan["stageKey"]; titles: Activity["titleKey"][]; places: Activity["placeKey"][] }> = {
  9: { date: "2027-05-15", stageKey: "stageArafat", titles: ["breakfast", "arafatDay", "muzdalifahNight", "dinner"], places: ["placeCamp", "placeArafat", "placeMuzdalifah", "placeMuzdalifah"] },
  10: { date: "2027-05-16", stageKey: "stageMina", titles: ["breakfast", "nahrDay", "lunch", "dinner"], places: ["placeMina", "placeJamarat", "placeMina", "placeMina"] },
  11: { date: "2027-05-17", stageKey: "stageMina", titles: ["breakfast", "tashreeqDay", "afternoonRest", "dinner"], places: ["placeMina", "placeJamarat", "placeMina", "placeMina"] },
  12: { date: "2027-05-18", stageKey: "stageMina", titles: ["breakfast", "tashreeqDay", "afternoonRest", "dinner"], places: ["placeMina", "placeJamarat", "placeMina", "placeMina"] },
  13: { date: "2027-05-19", stageKey: "stageMina", titles: ["breakfast", "tashreeqDay", "lunch", "dinner"], places: ["placeMina", "placeJamarat", "placeMina", "placeMina"] },
};

function generalDay(day: number): DayPlan {
  const config = generalDays[day];
  if (!config) return hajjDayEight();
  const starts = [390, 540, 840, 1140];
  return {
    day,
    date: config.date,
    stageKey: config.stageKey,
    sample: true,
    busShift: 0,
    activities: config.titles.map((titleKey, index) => flexible({
      id: `day-${day}-${index}`,
      titleKey,
      placeKey: config.places[index] ?? "placeMina",
      start: starts[index] ?? 600,
      duration: index === 1 ? 120 : 45,
      minDuration: 30,
      kind: index === 1 ? "anchored" : "flexible",
    })),
  };
}

function singleDay(profile: TripProfile): DayPlan {
  const isUmrah = profile.tripType === "umrah";
  return {
    day: 1,
    date: addDays(profile.arrivalDate, 1),
    stageKey: isUmrah ? "stageUmrah" : "stageMadinah",
    sample: true,
    busShift: 0,
    activities: [
      flexible({ id: "breakfast", titleKey: "breakfast", placeKey: "placeHotel", start: 405, duration: 30 }),
      fixed({ id: "briefing", titleKey: "briefing", placeKey: "placeHotel", start: 480, duration: 30 }),
      flexible({ id: "bag", titleKey: "prepareBag", placeKey: "placeHotel", start: 515, duration: 30, minDuration: 20, before: "gathering", priority: "high" }),
      flexible({ id: "gathering", titleKey: "gathering", placeKey: "placeGathering", start: 580, duration: 20, minDuration: 20, kind: "anchored", priority: "high" }),
      flexible({ id: "bus", titleKey: isUmrah ? "busHaram" : "busNabawi", placeKey: "placeBus", start: 600, duration: 50, minDuration: 50, kind: "anchored", priority: "high" }),
      flexible({ id: "main", titleKey: isUmrah ? "umrahRites" : "visitMadinah", placeKey: isUmrah ? "placeHaram" : "placeNabawi", start: 660, duration: 120, minDuration: 60, after: "bus", priority: "high" }),
      flexible({ id: "lunch", titleKey: "lunch", placeKey: "placeHotel", start: 840, duration: 45, minDuration: 30 }),
      flexible({ id: "afternoonRest", titleKey: "afternoonRest", placeKey: "placeHotel", start: 920, duration: 80, minDuration: 40 }),
      fixed({ id: "maghrib", titleKey: "maghrib", placeKey: isUmrah ? "placeHaram" : "placeNabawi", start: 1130, duration: 20 }),
      flexible({ id: "dinner", titleKey: "dinner", placeKey: "placeHotel", start: 1160, duration: 40, minDuration: 30 }),
    ],
  };
}

export function addDays(date: string, amount: number): string {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + amount);
  return value.toISOString().slice(0, 10);
}

function personalize(plan: DayPlan, profile: TripProfile): DayPlan {
  const gathering = plan.activities.find((activity) => activity.id === "gathering");
  const accessible = profile.wheelchair || profile.mobility === "help" || profile.accessibleRoutes;
  if (gathering) {
    gathering.duration = accessible ? 35 : profile.mobility === "slow" ? 30 : 20;
    gathering.minDuration = gathering.duration;
    gathering.start = 600 - gathering.duration;
    gathering.accessible = accessible;
  }
  if (profile.restPreference === "more") {
    for (const activity of plan.activities) {
      if (activity.id === "rest" || activity.id === "afternoonRest") {
        activity.duration += 15;
      }
    }
  }
  const knowledge = plan.activities.find((activity) => activity.id === "knowledge");
  const interest = profile.interests[0];
  if (knowledge && interest) {
    const topics = { history: "knowledgeHistory", rites: "knowledgeRites", landmarks: "knowledgeLandmarks", culture: "knowledgeCulture" } as const;
    knowledge.titleKey = topics[interest];
  }
  // Longer rests or gathering lead can collide with the template: settle once with the same engine.
  const settled = plan.activities.some((activity) => activity.id === "bus") ? replan(plan, 0, 460, true) : null;
  return settled?.ok ? settled.plan : plan;
}

export function buildJourney(profile: TripProfile): Record<string, DayPlan> {
  if (profile.tripType !== "hajj") return { "1": personalize(singleDay(profile), profile) };
  const plans: Record<string, DayPlan> = {};
  for (let day = 8; day <= 13; day += 1) {
    plans[String(day)] = personalize(day === 8 ? hajjDayEight() : generalDay(day), profile);
  }
  return plans;
}
