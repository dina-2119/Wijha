import type { Activity, DayPlan, PlanChange, PlanConflict, ReplanResult } from "./types";

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const end = (activity: Activity) => activity.start + activity.duration;
const overlaps = (a: Activity, b: Activity) => !a.deferred && !b.deferred && a.duration > 0 && b.duration > 0 && a.start < end(b) && end(a) > b.start;
const priorityWeight = { high: 0, normal: 1, low: 2 } as const;

export function detectConflicts(plan: DayPlan, now: number): PlanConflict[] {
  const conflicts: PlanConflict[] = [];
  const activities = plan.activities.filter((activity) => !activity.deferred && activity.duration > 0);
  for (let i = 0; i < activities.length; i += 1) {
    const a = activities[i];
    if (!a) continue;
    for (let j = i + 1; j < activities.length; j += 1) {
      const b = activities[j];
      if (b && overlaps(a, b)) conflicts.push({ activityIds: [a.id, b.id], reasonKey: "reasonOverlap", activityKey: b.titleKey });
    }
    if (a.start < now && end(a) > now && a.kind !== "fixed") {
      conflicts.push({ activityIds: [a.id], reasonKey: "reasonBeforeNow", activityKey: a.titleKey });
    }
  }
  return conflicts;
}

function isValid(activity: Activity, start: number, duration: number, byId: Map<string, Activity>, occupied: Activity[], now: number): boolean {
  if (start < now || start < activity.earliest || start + duration > activity.latest) return false;
  const candidate = { ...activity, start, duration, deferred: false };
  if (activity.after) {
    const before = byId.get(activity.after);
    if (!before || start < end(before)) return false;
  }
  if (activity.before) {
    const after = byId.get(activity.before);
    if (!after || start + duration > after.start) return false;
  }
  return !occupied.some((other) => overlaps(candidate, other));
}

function nearestSlot(activity: Activity, byId: Map<string, Activity>, occupied: Activity[], now: number): { start: number; duration: number } | null {
  const original = activity.start;
  for (let duration = activity.duration; duration >= activity.minDuration; duration -= 5) {
    let minimum = Math.max(activity.earliest, Math.ceil(now / 5) * 5);
    let maximum = Math.min(activity.latest, 1440) - duration;
    if (activity.after) {
      const before = byId.get(activity.after);
      if (!before) return null;
      minimum = Math.max(minimum, end(before));
    }
    if (activity.before) {
      const after = byId.get(activity.before);
      if (!after) return null;
      maximum = Math.min(maximum, after.start - duration);
    }
    const candidates: number[] = [];
    for (let start = Math.ceil(minimum / 5) * 5; start <= maximum; start += 5) candidates.push(start);
    if (original >= minimum && original <= maximum) candidates.push(original);
    candidates.sort((a, b) => Math.abs(a - original) - Math.abs(b - original) || a - b);
    for (const start of candidates) {
      if (isValid(activity, start, duration, byId, occupied, now)) return { start, duration };
    }
  }
  return null;
}

function changeFor(before: Activity, after: Activity): PlanChange {
  const moved = before.start !== after.start || before.duration !== after.duration;
  const type = after.deferred ? "deferred" : before.duration !== after.duration ? "shortened" : moved ? "moved" : "unchanged";
  const reasonKey = type === "deferred" ? "reasonDeferred" : type === "shortened" ? "reasonShortened" : type === "moved" ? before.id === "bus" ? "reasonBusMoved" : before.id === "gathering" ? "reasonGatheringMoved" : "reasonOverlap" : "reasonUnchanged";
  return {
    id: before.id,
    from: { start: before.start, duration: before.duration },
    to: { start: after.start, duration: after.duration },
    type,
    reasonKey,
  };
}

function failure(plan: DayPlan, conflicts: PlanConflict[], reasonKey: ReplanResult["reasonKey"], activityKey?: Activity["titleKey"]): ReplanResult {
  return {
    ok: false,
    plan,
    conflicts,
    changes: [],
    summary: { moved: 0, shortened: 0, deferred: 0 },
    reasonKey,
    ...(activityKey ? { reasonParams: { activity: activityKey } } : {}),
  };
}

export function replan(original: DayPlan, busShift: number, now: number, settle = false): ReplanResult {
  if (busShift === 0 && !settle) {
    return {
      ok: true,
      plan: original,
      conflicts: [],
      changes: original.activities.map((activity) => changeFor(activity, activity)),
      summary: { moved: 0, shortened: 0, deferred: 0 },
    };
  }
  const plan = clone(original);
  plan.busShift = busShift;
  const bus = plan.activities.find((activity) => activity.id === "bus");
  const gathering = plan.activities.find((activity) => activity.id === "gathering");
  if (!bus || !gathering) return failure(original, [], "reasonNoSpace");
  bus.start += busShift;
  gathering.start = bus.start - gathering.duration;
  const candidateConflicts = detectConflicts(plan, now);
  const fixedItems = plan.activities.filter((activity) => activity.kind === "fixed");
  const fixedCollision = [bus, gathering].flatMap((moving) => fixedItems.filter((item) => overlaps(moving, item)).map((item) => ({ moving, item })))[0];
  if (fixedCollision) return failure(original, candidateConflicts, "reasonFixedConflict", fixedCollision.item.titleKey);
  if (gathering.start < now) return failure(original, candidateConflicts, "reasonBeforeNow", gathering.titleKey);

  const byId = new Map(plan.activities.map((activity) => [activity.id, activity]));
  const occupied = plan.activities.filter((activity) => activity.kind === "fixed" || activity.kind === "anchored" || (activity.kind === "flexible" && end(activity) <= now));
  const flexibleItems = plan.activities
    .filter((activity) => activity.kind === "flexible" && end(activity) > now)
    .sort((a, b) => priorityWeight[a.priority] - priorityWeight[b.priority] || a.start - b.start);

  for (const activity of flexibleItems) {
    if (isValid(activity, activity.start, activity.duration, byId, occupied, now)) {
      occupied.push(activity);
      continue;
    }
    const slot = nearestSlot(activity, byId, occupied, now);
    if (!slot) {
      if (activity.optional) {
        activity.deferred = true;
        activity.duration = 0;
        continue;
      }
      return failure(original, candidateConflicts, "reasonNoSpace", activity.titleKey);
    }
    activity.start = slot.start;
    activity.duration = slot.duration;
    occupied.push(activity);
  }

  const finalConflicts = detectConflicts(plan, now).filter((conflict) => conflict.reasonKey === "reasonOverlap");
  if (finalConflicts.length > 0) return failure(original, candidateConflicts, "reasonNoSpace");
  const changes = original.activities.map((activity) => {
    const next = plan.activities.find((item) => item.id === activity.id);
    return next ? changeFor(activity, next) : changeFor(activity, activity);
  });
  return {
    ok: true,
    plan,
    conflicts: candidateConflicts,
    changes,
    summary: {
      moved: changes.filter((change) => change.type === "moved").length,
      shortened: changes.filter((change) => change.type === "shortened").length,
      deferred: changes.filter((change) => change.type === "deferred").length,
    },
  };
}
