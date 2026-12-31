import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, BookOpen, CalendarDays, ChevronLeft, HeartHandshake, MapPin, UserRound, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../components/AppProvider";
import { WijhaLogo } from "../components/brand/WijhaLogo";
import { SectionTitle, Tag, Time } from "../components/app/Common";
import { photos } from "../data/photos";
import { formatDate } from "../lib/format";
import { useSecondsUntil, useToday } from "../lib/journey";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/home")({ head: () => pageHead("Home | WIJHA", "Your journey at a glance."), component: HomePage });

const iconLink = "relative flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface text-ink";

function HomePage() {
  const { t, state, nowMinutes } = useApp();
  const { days, day, plan, next, isChanged, stageList, stageIndex } = useToday();
  const seconds = useSecondsUntil(next?.start);
  if (!plan) return null;
  const unread = state.notifications.some((item) => !item.read);
  const latest = state.notifications[0];
  const two = (value: number) => String(value).padStart(2, "0");
  const countdown = `${two(Math.floor(seconds / 3600))}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`;
  const quick = [
    { to: "/journey" as const, icon: CalendarDays, label: t("todaysPlan") },
    { to: "/guide" as const, icon: BookOpen, label: t("knowledgeGuide") },
    { to: null, icon: Volume2, label: t("voiceGuidance") },
    { to: "/support" as const, icon: HeartHandshake, label: t("support") },
  ];
  const row = "flex min-h-[4.25rem] w-full items-center gap-4 py-3 text-start text-lg font-semibold text-ink";
  const chevron = <ChevronLeft aria-hidden="true" size={20} strokeWidth={1.5} className="text-subtle ltr:rotate-180" />;
  return (
    <div>
      <div className="mx-auto max-w-[1440px] px-5 pt-5 sm:px-8 lg:px-12 lg:pt-8">
        <div className="flex items-center justify-between">
          <WijhaLogo variant="mark" className="h-10 w-auto lg:h-12" label={t("logoLabel")} />
          <div className="flex items-center gap-2">
            <Link to="/notifications" aria-label={t("openNotifications")} className={iconLink}><Bell aria-hidden="true" size={21} strokeWidth={1.5} />{unread ? <span className="absolute end-3 top-3 h-2.5 w-2.5 rounded-full border-2 border-surface bg-destructive"><span className="sr-only">{t("unread")}</span></span> : null}</Link>
            <Link to="/account" aria-label={t("openProfile")} className={iconLink}><UserRound aria-hidden="true" size={21} strokeWidth={1.5} /></Link>
          </div>
        </div>
        <h1 className="mt-6 text-3xl font-bold leading-tight text-ink sm:text-5xl">{t("greeting", { name: state.session?.name ?? "" })}</h1>
        <p className="mt-2 text-subtle sm:text-lg">{formatDate(plan.date, state.language, true)} · {formatDate(plan.date, state.language)}</p>
        {state.session?.judge ? <p className="mt-3"><Tag gold>{t("judgeBadge")}</Tag></p> : null}
      </div>
      <figure className="relative mt-6 h-[58vw] max-h-[560px] min-h-[290px] w-full overflow-hidden">
        <picture><source media="(max-width: 767px)" srcSet={photos.haramMobile} /><img src={photos.haram} alt={t("haram")} fetchPriority="high" className="h-full w-full object-cover object-[48%_80%]" /></picture>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-navy/95 to-transparent" />
        <figcaption className="absolute inset-x-0 bottom-0 px-5 pb-3 text-center text-on-navy sm:pb-8">
          <a href="https://quran.com/2/197" target="_blank" rel="noreferrer" lang="ar" dir="rtl" className="inline-block"><span className="block text-lg font-semibold leading-9 sm:text-2xl">وَتَزَوَّدُوا فَإِنَّ خَيْرَ الزَّادِ التَّقْوَىٰ</span><span className="text-sm text-on-navy/85">البقرة: <bdi>197</bdi></span></a>
        </figcaption>
      </figure>
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-9 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:gap-x-14 lg:px-12 lg:py-12">
        <section aria-labelledby="now-title" className="rounded-3xl bg-navy p-6 text-on-navy sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="now-title" className="text-xl font-bold sm:text-2xl">{t("currentJourney")}</h2><span className="text-on-navy/80">{t("dayOf", { x: days.indexOf(day) + 1, y: days.length })}</span></div>
          <p className="mt-6 text-sm text-on-navy/75">{t("currentStage")}</p>
          <p className="text-3xl font-bold sm:text-4xl">{t(stageList[stageIndex] ?? plan.stageKey)}</p>
          <ol className="mt-8 flex" aria-label={t("journey")}>
            {stageList.map((stage, index) => <li key={stage} aria-current={index === stageIndex ? "step" : undefined} className="relative flex-1 text-center">
              {index > 0 ? <span aria-hidden="true" className={`absolute end-1/2 top-[9px] h-0.5 w-full ${index <= stageIndex ? "bg-gold" : "bg-on-navy/25"}`} /> : null}
              <span aria-hidden="true" className={`relative mx-auto block h-5 w-5 rounded-full border-2 ${index < stageIndex ? "border-gold bg-gold" : index === stageIndex ? "border-gold bg-navy ring-4 ring-gold/30" : "border-on-navy/40 bg-navy"}`} />
              <span className={`mt-3 block text-sm ${index === stageIndex ? "font-bold text-gold" : "text-on-navy/75"}`}>{t(stage)}</span>
            </li>)}
          </ol>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-on-navy/15 pt-5">
            <p><span className="block text-sm text-on-navy/75">{t("nextStage")}</span><span className="text-lg font-semibold">{t(stageList[stageIndex + 1] ?? plan.stageKey)}</span></p>
            <Link to="/journey" className="inline-flex min-h-12 items-center rounded-xl bg-surface px-5 font-semibold text-ink">{t("journeyDetails")}</Link>
          </div>
        </section>
        <section aria-labelledby="next-title" className="flex flex-col justify-center">
          <div className="flex items-center justify-between gap-2"><h2 id="next-title" className="text-xl font-bold text-ink sm:text-2xl">{t("nextActivity")}</h2><Tag>{t("demoTime")} · <Time minutes={nowMinutes} className="ms-1" /></Tag></div>
          {next ? <>
            <p className="mt-5 text-2xl font-bold leading-snug text-ink sm:text-3xl">{t(next.titleKey)}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 text-subtle"><Time minutes={next.start} className="text-lg font-semibold text-ink" /><span className="inline-flex items-center gap-1"><MapPin aria-hidden="true" size={17} strokeWidth={1.5} />{t(next.placeKey)}</span></p>
            <p role="timer" aria-label={t("liveCountdown")} dir="ltr" className="mt-5 border-y border-gold/60 py-4 text-center text-5xl font-bold tabular-nums text-navy">{countdown}</p>
            {isChanged(next) ? <p className="mt-4 rounded-xl border border-gold bg-accent px-4 py-3 font-semibold text-ink">{t("timeChanged")}</p> : null}
          </> : <p className="mt-4 text-subtle">{t("noActivity")}</p>}
        </section>
        <section aria-labelledby="quick-title">
          <SectionTitle><span id="quick-title">{t("quickAccess")}</span></SectionTitle>
          <ul className="divide-y divide-border border-y border-border sm:grid sm:grid-cols-2 sm:gap-x-10 sm:divide-y-0">
            {quick.map(({ to, icon: Icon, label }) => { const content = <><Icon aria-hidden="true" size={26} strokeWidth={1.5} className="shrink-0 text-gold" /><span className="flex-1">{label}{to ? null : <span className="ms-2 text-sm font-normal text-subtle">({t("prototype")})</span>}</span>{chevron}</>;
              return <li key={label}>{to ? <Link to={to} className={row}>{content}</Link> : <button type="button" className={row} onClick={() => toast(t("voiceNotConnected"))}>{content}</button>}</li>; })}
          </ul>
        </section>
        <section aria-labelledby="alerts-title">
          <SectionTitle action={latest ? <Link to="/notifications" className="inline-flex min-h-12 items-center font-semibold text-ink underline decoration-gold underline-offset-4">{t("viewAll")}</Link> : undefined}><span id="alerts-title">{t("alerts")}</span></SectionTitle>
          {latest ? <ul className="space-y-3 border-s-2 border-gold ps-5">{latest.changes.slice(0, 4).map((change) => { const item = plan.activities.find((activity) => activity.id === change.id); return item ? <li key={change.id}><p className="font-semibold text-ink">{t(item.titleKey)}</p><p className="text-subtle">{change.type === "deferred" ? t("deferred") : <bdi dir="ltr"><Time minutes={change.from.start} /> → <Time minutes={change.to.start} className="font-semibold text-ink" /></bdi>}</p></li> : null; })}</ul> : <p className="text-subtle">{t("noChanges")}</p>}
        </section>
      </div>
    </div>
  );
}
