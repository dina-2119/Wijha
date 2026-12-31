import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Bus, Loader2, RotateCcw, ShieldCheck, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../AppProvider";
import { ActionButton, QuietButton, Time } from "../app/Common";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog";
import { replan } from "../../lib/planner";
import type { DayPlan, ReplanResult } from "../../lib/planner/types";
import type { TranslationKey } from "../../lib/i18n/types";
import { sorted } from "../../lib/journey";

type Phase = "idle" | "detecting" | "conflict" | "proposal" | "impossible";

export function ReplanLab({ plan, original, day, onHighlight }: { plan: DayPlan; original: DayPlan; day: number; onHighlight: (ids: string[]) => void }) {
  const { t, nowMinutes, acceptPlan, resetPlan } = useApp();
  const [phase, setPhase] = useState<Phase>("idle");
  const [shift, setShift] = useState(plan.busShift);
  const [result, setResult] = useState<ReplanResult | null>(null);
  const conflictIds = [...new Set(result?.conflicts.flatMap((conflict) => conflict.activityIds) ?? [])].filter((id) => id !== "bus");
  const titleOf = (id: string) => { const item = original.activities.find((activity) => activity.id === id); return item ? t(item.titleKey) : ""; };

  useEffect(() => {
    if (phase !== "detecting") return;
    const timer = window.setTimeout(() => {
      onHighlight(conflictIds);
      setPhase(!result?.ok ? "impossible" : "conflict");
    }, 1100);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const tryShift = (delta: number) => {
    const next = plan.busShift + delta;
    onHighlight([]);
    if (next === 0) { reset(); return; }
    setShift(next);
    setResult(replan(original, next, nowMinutes));
    setPhase("detecting");
  };
  const reset = () => { resetPlan(day); setPhase("idle"); setResult(null); setShift(0); onHighlight([]); };
  const close = () => { setPhase("idle"); setShift(plan.busShift); onHighlight([]); };
  const accept = () => { if (result) { acceptPlan(day, result, shift); toast.success(t("planAccepted")); } setPhase("idle"); onHighlight([]); };
  const decline = () => { close(); toast(t("planDeclined")); };
  const reason = () => {
    const key = result?.reasonKey ?? "reasonNoSpace";
    const activity = result?.reasonParams?.["activity"];
    return t(key, { activity: activity ? t(activity as TranslationKey) : t("gathering") });
  };

  return (
    <section aria-labelledby="lab-title" className="rounded-3xl bg-navy p-6 text-on-navy sm:p-8">
      <p className="text-sm font-medium text-gold">{t("demoScenario")}</p>
      <h2 id="lab-title" className="mt-1 text-2xl font-bold">{t("replanningLab")}</h2>
      <p className="mt-4 flex items-center gap-3 border-y border-on-navy/15 py-4">
        <Bus aria-hidden="true" strokeWidth={1.5} className="shrink-0 text-gold" />
        <span className="flex-1 text-on-navy/80">{t("busTime")}</span>
        <Time minutes={600 + plan.busShift} className="text-2xl font-bold" />
      </p>
      <div className="mt-5 grid gap-3">
        <button type="button" disabled={phase === "detecting"} onClick={() => tryShift(-45)} className="flex min-h-14 items-center justify-between gap-3 rounded-xl bg-surface px-5 font-semibold text-ink disabled:opacity-60">{t("busEarlier")}<ArrowUp aria-hidden="true" size={20} strokeWidth={1.5} /></button>
        <button type="button" disabled={phase === "detecting"} onClick={() => tryShift(45)} className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-on-navy/40 px-5 font-semibold disabled:opacity-60">{t("busLater")}<ArrowDown aria-hidden="true" size={20} strokeWidth={1.5} /></button>
        <button type="button" disabled={plan.busShift === 0 || phase === "detecting"} onClick={reset} className="inline-flex min-h-12 items-center justify-center gap-2 font-medium text-on-navy/80 disabled:opacity-40"><RotateCcw aria-hidden="true" size={17} strokeWidth={1.5} />{t("reset")}</button>
      </div>
      <div aria-live="polite">
        {phase === "detecting" ? <p className="mt-4 flex items-center gap-3 text-on-navy/90"><Loader2 aria-hidden="true" className="shrink-0 animate-spin text-gold" size={20} />{t("detectingConflict")}</p> : null}
        {phase === "conflict" ? <div className="mt-4 rounded-2xl bg-surface p-5 text-ink">
          {conflictIds.length ? <p className="flex gap-3"><TriangleAlert aria-hidden="true" className="mt-1 shrink-0 text-destructive" size={20} strokeWidth={1.5} /><span>{t("conflictFound", { activities: conflictIds.map(titleOf).join("، ") })}</span></p> : <p>{t("reasonBusMoved")}</p>}
          <ActionButton className="mt-4 w-full" onClick={() => setPhase("proposal")}>{t("seeProposal")}</ActionButton>
        </div> : null}
        {phase === "impossible" ? <div role="alert" className="mt-4 rounded-2xl bg-surface p-5 text-ink">
          <h3 className="text-lg font-bold">{t("noPlanTitle")}</h3>
          <p className="mt-2">{reason()}</p>
          <p className="mt-2 text-subtle">{t("noPlanBody")}</p>
          <QuietButton className="mt-4 w-full" onClick={close}>{t("close")}</QuietButton>
        </div> : null}
      </div>
      <Dialog open={phase === "proposal"} onOpenChange={(open) => { if (!open) decline(); }}>
        <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-3xl bg-ivory p-5 text-start sm:p-8">
          {result?.ok ? <Proposal result={result} before={original} after={result.plan} shift={shift} /> : null}
          <div className="sticky -bottom-5 -mx-5 grid grid-cols-2 gap-3 border-t border-border bg-ivory p-4 sm:-bottom-8 sm:-mx-8 sm:px-8"><ActionButton onClick={accept}>{t("accept")}</ActionButton><QuietButton onClick={decline}>{t("decline")}</QuietButton></div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Proposal({ result, before, after, shift }: { result: ReplanResult; before: DayPlan; after: DayPlan; shift: number }) {
  const { t } = useApp();
  const range = (start: number, duration: number) => <bdi dir="ltr" className="whitespace-nowrap"><Time minutes={start} />–<Time minutes={start + duration} /></bdi>;
  return <>
    <DialogTitle className="text-2xl font-bold text-ink">{t("proposalTitle")}</DialogTitle>
    <DialogDescription className="text-base text-subtle">{t("busTime")}: <bdi dir="ltr"><Time minutes={600} /> → <Time minutes={600 + shift} className="font-semibold text-ink" /></bdi> · {t("changesSummary", result.summary)}</DialogDescription>
    <div className="grid grid-cols-[1fr_1fr] gap-x-3 border-b border-gold pb-2 text-sm font-bold text-ink"><span>{t("before")}</span><span>{t("after")}</span></div>
    <ul className="divide-y divide-border">
      {sorted(after).map((item) => {
        const old = before.activities.find((activity) => activity.id === item.id) ?? item;
        const change = result.changes.find((entry) => entry.id === item.id);
        const same = !change || change.type === "unchanged";
        return <li key={item.id} className={`py-3 ${same ? "opacity-55" : ""}`}>
          <p className={same ? "text-ink" : "font-bold text-ink"}>{t(item.titleKey)}</p>
          <div className="mt-0.5 grid grid-cols-[1fr_1fr] gap-x-3 text-base"><span className="text-subtle">{range(old.start, old.duration)}</span><span className={same ? "text-subtle" : "font-semibold text-ink"}>{item.deferred ? t("deferred") : range(item.start, item.duration)}</span></div>
          {same ? null : <p className="mt-1 border-s-2 border-gold ps-3 text-sm text-ink">{t(change.reasonKey)}</p>}
        </li>;
      })}
    </ul>
    <p className="flex items-center gap-3 rounded-2xl bg-accent p-4 font-medium text-ink"><ShieldCheck aria-hidden="true" className="shrink-0" strokeWidth={1.5} />{t("fixedKept")}</p>
  </>;
}
