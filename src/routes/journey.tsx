import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "../components/AppProvider";
import { PageContainer, Tag, Time } from "../components/app/Common";
import { ReplanLab } from "../components/journey/ReplanLab";
import { Timeline } from "../components/journey/Timeline";
import { formatDate } from "../lib/format";
import { useToday } from "../lib/journey";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/journey")({ head: () => pageHead("My journey | WIJHA", "Your daily plan, with replanning when times change."), component: JourneyPage });

function JourneyPage() {
  const { t, state, nowMinutes } = useApp();
  const today = useToday();
  const [selected, setSelected] = useState(today.day);
  const [highlight, setHighlight] = useState<string[]>([]);
  const plan = state.plans[String(selected)];
  if (!plan || !today.plan || !today.original) return null;
  const isToday = selected === today.day;
  const profile = state.profile;
  const accessible = profile && (profile.wheelchair || profile.accessibleRoutes || profile.mobility === "help");
  return (
    <PageContainer>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-4xl font-bold text-ink">{t("myJourney")}</h1><p className="mt-2 text-subtle">{formatDate(plan.date, state.language, true)} · {formatDate(plan.date, state.language)}</p></div>
        {isToday ? <Tag gold>{t("demoTime")} · <Time minutes={nowMinutes} className="ms-1 font-semibold" /></Tag> : null}
      </header>
      {today.days.length > 1 ? <div role="tablist" aria-label={t("selectDay")} className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1">
        {today.days.map((day) => <button key={day} type="button" role="tab" aria-selected={day === selected} onClick={() => { setSelected(day); setHighlight([]); }} className={`min-h-12 shrink-0 rounded-full border px-5 font-semibold ${day === selected ? "border-navy bg-navy text-on-navy" : "border-border bg-surface text-ink"}`}>{t("day", { day })}</button>)}
      </div> : null}
      <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,420px)] lg:items-start lg:gap-14">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap gap-2"><Tag>{isToday ? t("sampleData") : t("campaignConfirm")}</Tag>
            {isToday && accessible ? <Tag gold>{t("accessibleRouteTag")}</Tag> : null}
            {isToday && profile?.restPreference === "more" ? <Tag gold>{t("extraRestTag")}</Tag> : null}
            {isToday && profile?.interests.length ? <Tag gold>{t("interestTag")}</Tag> : null}
          </div>
          <Timeline plan={plan} isToday={isToday} isChanged={today.isChanged} highlight={highlight} />
          <p className="mt-5 text-sm text-subtle">{t("sampleTimes")}</p>
        </div>
        {isToday ? <aside className="order-first lg:order-none lg:sticky lg:top-8"><ReplanLab key={today.plan.busShift} plan={today.plan} original={today.original} day={today.day} onHighlight={setHighlight} /></aside> : null}
      </div>
    </PageContainer>
  );
}
