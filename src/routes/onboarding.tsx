import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Pencil } from "lucide-react";
import { useApp } from "../components/AppProvider";
import { WijhaLogo } from "../components/brand/WijhaLogo";
import { AuthLayout } from "../components/app/AuthLayout";
import { ActionButton, ChoiceCard, QuietButton, Time } from "../components/app/Common";
import { defaultProfile } from "../lib/defaults";
import { formatDate } from "../lib/format";
import type { TranslationKey } from "../lib/i18n/types";
import type { TripProfile } from "../lib/planner/types";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/onboarding")({ head: () => pageHead("Personalise your journey | WIJHA", "Shape the plan around your needs."), component: OnboardingPage });

const DRAFT = "wijha-onboarding-draft";
type Option<V> = [V, TranslationKey];
export const options = {
  tripType: [["hajj", "hajj"], ["umrah", "umrah"], ["visit", "visit"]] as Option<TripProfile["tripType"]>[],
  destinations: [["makkah", "makkah"], ["mina", "mina"], ["arafat", "arafat"], ["muzdalifah", "muzdalifah"], ["madinah", "madinah"]] as Option<string>[],
  ageGroup: [["18-30", "age18_30"], ["31-50", "age31_50"], ["51-65", "age51_65"], ["66+", "age66plus"]] as Option<TripProfile["ageGroup"]>[],
  mobility: [["easy", "mobilityEasy"], ["slow", "mobilitySlow"], ["help", "mobilityHelp"]] as Option<TripProfile["mobility"]>[],
  yesNo: [[true, "yes"], [false, "no"]] as Option<boolean>[],
  restPreference: [["light", "restLight"], ["balanced", "restBalanced"], ["more", "restMore"]] as Option<TripProfile["restPreference"]>[],
  supportNeeds: [["hearing", "hearing"], ["vision", "vision"], ["companion", "companionNeed"], ["largeText", "largeText"], ["medication", "medication"]] as Option<TripProfile["supportNeeds"][number]>[],
  interests: [["history", "history"], ["rites", "rites"], ["landmarks", "landmarks"], ["culture", "culture"]] as Option<TripProfile["interests"][number]>[],
};
const views = ["tripType", "dates", "destinations", "age", "mobility", "access", "rest", "support", "schedule", "interests", "review"] as const;
const stepOf = [0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 3];
const steps: TranslationKey[] = ["trip", "personalNeeds", "tripDetails", "review"];

function OnboardingPage() {
  const { t, state, hydrated, setProfile } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState<TripProfile>(() => {
    try { const draft = sessionStorage.getItem(DRAFT); if (draft) return { ...defaultProfile, ...(JSON.parse(draft) as Partial<TripProfile>) }; } catch { /* ignore a broken draft */ }
    return state.profile ?? defaultProfile;
  });
  const [view, setView] = useState(state.profile ? views.length - 1 : 0);
  const [editing, setEditing] = useState(false);
  const [building, setBuilding] = useState(false);

  useEffect(() => { if (hydrated && !state.session) void navigate({ to: "/login" }); }, [hydrated, state.session, navigate]);
  useEffect(() => { sessionStorage.setItem(DRAFT, JSON.stringify(form)); }, [form]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);

  const set = <K extends keyof TripProfile>(key: K, value: TripProfile[K]) => setForm((previous) => ({ ...previous, [key]: value }));
  const pick = <V,>(list: Option<V>[], value: V, onPick: (value: V) => void, columns = "") => <div className={`grid gap-3 ${columns}`}>{list.map(([item, label]) => <ChoiceCard key={label} selected={value === item} onClick={() => onPick(item)}><span>{t(label)}</span>{value === item ? <Check aria-hidden="true" size={20} /> : null}</ChoiceCard>)}</div>;
  const pickMany = <V,>(list: Option<V>[], values: V[], onPick: (values: V[]) => void) => <div className="grid gap-3 sm:grid-cols-2">{list.map(([item, label]) => { const on = values.includes(item); return <ChoiceCard key={label} selected={on} onClick={() => onPick(on ? values.filter((entry) => entry !== item) : [...values, item])}><span>{t(label)}</span>{on ? <Check aria-hidden="true" size={20} /> : null}</ChoiceCard>; })}</div>;
  const dateError = form.departureDate <= form.arrivalDate;
  const name = views[view] ?? "review";
  const last = view === views.length - 1;
  const step = stepOf[view] ?? 0;

  const content: Record<(typeof views)[number], [TranslationKey, ReactNode]> = {
    tripType: ["tripType", pick(options.tripType, form.tripType, (value) => set("tripType", value))],
    dates: ["trip", <div className="grid gap-5 sm:grid-cols-2">{(["arrivalDate", "departureDate"] as const).map((key) => <label key={key} className="block"><span className="mb-2 block font-semibold text-ink">{t(key)}</span><input type="date" required value={form[key]} onChange={(event) => { if (event.target.value) set(key, event.target.value); }} className="min-h-14 w-full rounded-xl border border-input bg-surface px-4 text-ink" /><span className="mt-2 block text-sm text-subtle">{formatDate(form[key], state.language, true)}</span></label>)}{dateError ? <p role="alert" className="text-destructive sm:col-span-2">{t("dateError")}</p> : null}</div>],
    destinations: ["destinations", pickMany(options.destinations, form.destinations, (value) => set("destinations", value))],
    age: ["ageGroup", pick(options.ageGroup, form.ageGroup, (value) => set("ageGroup", value), "grid-cols-2")],
    mobility: ["mobility", pick(options.mobility, form.mobility, (value) => set("mobility", value))],
    access: ["accessibleRoutes", <div className="space-y-7"><div><p className="mb-3 font-semibold text-ink">{t("wheelchair")}</p>{pick(options.yesNo, form.wheelchair, (value) => set("wheelchair", value), "grid-cols-2")}</div><div><p className="mb-3 font-semibold text-ink">{t("accessibleRoutes")}</p>{pick(options.yesNo, form.accessibleRoutes, (value) => set("accessibleRoutes", value), "grid-cols-2")}</div></div>],
    rest: ["restPreference", pick(options.restPreference, form.restPreference, (value) => set("restPreference", value))],
    support: ["supportNeeds", pickMany(options.supportNeeds, form.supportNeeds, (value) => set("supportNeeds", value))],
    schedule: ["campaignSchedule", <div className="space-y-4"><ChoiceCard selected onClick={() => undefined}><span><b className="block">{t("sampleSchedule")}</b><span className="text-sm text-subtle">{t("sampleScheduleBody")}</span></span><Check aria-hidden="true" size={20} className="shrink-0" /></ChoiceCard><p className="flex items-center justify-between border-b border-border py-3"><span className="text-subtle">{t("busTime")}</span><Time minutes={600} className="text-xl font-bold text-ink" /></p><p className="pt-3 font-semibold text-ink">{t("accommodation")}</p><ChoiceCard selected onClick={() => undefined}><span>{t("accommodationSample")}</span><Check aria-hidden="true" size={20} className="shrink-0" /></ChoiceCard></div>],
    interests: ["interests", pickMany(options.interests, form.interests, (value) => set("interests", value))],
    review: ["review", <Review form={form} edit={(index) => { setEditing(true); setView(index); }} />],
  };

  const next = () => {
    if (name === "dates" && dateError) return;
    if (editing) { setEditing(false); setView(views.length - 1); return; }
    if (!last) { setView(view + 1); return; }
    setBuilding(true);
    window.setTimeout(() => { sessionStorage.removeItem(DRAFT); setProfile(form); void navigate({ to: "/home" }); }, 2700);
  };

  if (building) return <Building />;
  const [title, body] = content[name];
  return (
    <AuthLayout wide>
      <div className="mx-auto w-full max-w-2xl">
        <WijhaLogo variant="mark" className="mx-auto h-12 w-auto" label={t("logoLabel")} />
        <ol className="mt-8 grid grid-cols-4 gap-2" aria-label={t("review")}>{steps.map((label, index) => { const from = stepOf.indexOf(index); const size = stepOf.filter((entry) => entry === index).length; const progress = Math.min(1, Math.max(0, (view - from + 1) / size)); return <li key={label} aria-current={index === step ? "step" : undefined}><span className="block h-1.5 overflow-hidden rounded-full bg-border"><span className="block h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${progress * 100}%` }} /></span><span className={`mt-2 block text-xs leading-5 sm:text-sm ${index === step ? "font-bold text-ink" : "text-subtle"}`}>{t(label)}</span></li>; })}</ol>
        <div key={name} className="page-enter min-h-[21rem] pt-9"><h1 className="mb-6 text-3xl font-bold leading-snug text-ink">{t(title)}</h1>{body}</div>
        <div className="mt-8 grid grid-cols-[auto_1fr] gap-3">
          <QuietButton disabled={view === 0} onClick={() => { setEditing(false); setView(Math.max(0, view - 1)); }}>{t("previous")}</QuietButton>
          <ActionButton onClick={next} disabled={name === "dates" && dateError}>{last ? t("createTrip") : editing ? t("save") : t("next")}</ActionButton>
        </div>
      </div>
    </AuthLayout>
  );
}

function Review({ form, edit }: { form: TripProfile; edit: (view: number) => void }) {
  const { t, state } = useApp();
  const label = <V,>(list: Option<V>[], value: V) => { const found = list.find(([item]) => item === value); return found ? t(found[1]) : ""; };
  const many = <V,>(list: Option<V>[], values: V[]) => values.map((value) => label(list, value)).join(" · ") || "—";
  const sections: [TranslationKey, number, [TranslationKey, string][]][] = [
    ["trip", 0, [["tripType", label(options.tripType, form.tripType)], ["arrivalDate", formatDate(form.arrivalDate, state.language)], ["departureDate", formatDate(form.departureDate, state.language)], ["destinations", many(options.destinations, form.destinations)]]],
    ["personalNeeds", 3, [["ageGroup", label(options.ageGroup, form.ageGroup)], ["mobility", label(options.mobility, form.mobility)], ["wheelchair", t(form.wheelchair ? "yes" : "no")], ["accessibleRoutes", t(form.accessibleRoutes ? "yes" : "no")], ["restPreference", label(options.restPreference, form.restPreference)], ["supportNeeds", many(options.supportNeeds, form.supportNeeds)]]],
    ["tripDetails", 8, [["campaignSchedule", t("sampleSchedule")], ["accommodation", t("accommodationSample")], ["interests", many(options.interests, form.interests)]]],
  ];
  return <div className="space-y-8">{sections.map(([title, target, rows]) => <section key={title}>
    <div className="flex items-center justify-between border-b border-gold pb-1"><h2 className="text-xl font-bold text-ink">{t(title)}</h2><button type="button" onClick={() => edit(target)} className="inline-flex min-h-12 items-center gap-2 font-semibold text-ink"><Pencil aria-hidden="true" size={16} strokeWidth={1.5} />{t("edit")}<span className="sr-only">{t(title)}</span></button></div>
    <dl className="divide-y divide-border">{rows.map(([key, value]) => <div key={key} className="grid grid-cols-[2fr_3fr] gap-4 py-3"><dt className="text-subtle">{t(key)}</dt><dd className="font-medium text-ink">{value}</dd></div>)}</dl>
  </section>)}</div>;
}

function Building() {
  const { t } = useApp();
  const labels: TranslationKey[] = ["buildingStepDates", "buildingStepNeeds", "buildingStepSchedule", "buildingStepPlan"];
  return <AuthLayout><div role="status" className="text-center">
    <WijhaLogo variant="mark" className="mx-auto h-16 w-auto" label={t("logoLabel")} />
    <h1 className="mt-8 text-3xl font-bold text-ink">{t("buildingTrip")}</h1>
    <div className="relative mx-auto mt-10 w-full max-w-xs text-start">
      <svg aria-hidden="true" viewBox="0 0 24 300" className="absolute start-0 top-3 h-[270px] w-6 text-gold" fill="none" stroke="currentColor" strokeWidth="3"><path className="build-path" d="M12 0C22 50 2 50 12 100S2 150 12 200S22 250 12 300" /></svg>
      <ol>{labels.map((label, index) => <li key={label} className="build-node flex h-[90px] items-start gap-5 text-lg font-semibold text-ink" style={{ animationDelay: `${250 + index * 520}ms` }}><span aria-hidden="true" className="relative mt-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-gold"><Check size={14} strokeWidth={2.5} /></span>{t(label)}</li>)}</ol>
    </div>
  </div></AuthLayout>;
}
