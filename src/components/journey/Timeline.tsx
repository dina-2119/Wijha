import { Accessibility, Check, Link2, Lock, Waves } from "lucide-react";
import { useApp } from "../AppProvider";
import { Time } from "../app/Common";
import { sorted, statusOf } from "../../lib/journey";
import type { Activity, DayPlan } from "../../lib/planner/types";

export function Timeline({ plan, isToday, isChanged, highlight = [] }: { plan: DayPlan; isToday: boolean; isChanged: (activity: Activity) => boolean; highlight?: string[] }) {
  const { t, nowMinutes } = useApp();
  return (
    <ol className="relative">
      <span aria-hidden="true" className="absolute inset-y-4 start-[5.05rem] w-px bg-gold/50" />
      {sorted(plan).map((item) => {
        const status = statusOf(item, nowMinutes, isToday);
        const changed = isToday && status !== "deferred" && isChanged(item);
        const conflict = highlight.includes(item.id);
        const done = status === "completed";
        return (
          <li key={item.id} aria-current={status === "now" ? "step" : undefined} className={`relative grid grid-cols-[4rem_2.2rem_1fr] items-start rounded-2xl py-3.5 transition-colors duration-500 ${conflict ? "bg-destructive/10 ring-1 ring-destructive/40" : status === "now" ? "bg-surface quiet-shadow" : ""}`}>
            <Time minutes={item.start} className={`ps-2 pt-0.5 text-base font-semibold ${done || status === "deferred" ? "text-subtle" : "text-ink"} ${status === "deferred" ? "line-through" : ""}`} />
            <span aria-hidden="true" className="relative z-10 flex h-7 items-center justify-center">
              {done ? <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-navy"><Check size={13} strokeWidth={2.5} /></span>
                : status === "now" ? <span className="h-5 w-5 rounded-full border-[5px] border-navy bg-gold" />
                : <span className={`h-3.5 w-3.5 rounded-full border-2 bg-ivory ${item.kind === "fixed" ? "border-navy bg-navy" : "border-gold"}`} />}
            </span>
            <div className="min-w-0 pe-3">
              <h3 className={`text-base font-semibold leading-7 sm:text-lg ${done ? "text-subtle" : "text-ink"}`}>{t(item.titleKey)}</h3>
              <p className="text-sm text-subtle">{t(item.placeKey)}{status !== "deferred" ? <> · {t("minutes", { count: item.duration })}</> : null}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="inline-flex items-center gap-1 text-subtle">{item.kind === "fixed" ? <Lock size={14} strokeWidth={1.5} /> : item.kind === "anchored" ? <Link2 size={14} strokeWidth={1.5} /> : <Waves size={14} strokeWidth={1.5} />}{t(item.kind)}</span>
                {status !== "upcoming" ? <span className={`font-semibold ${done ? "text-subtle" : "text-ink"}`}>{t(status)}</span> : null}
                {changed ? <span className="rounded-full border border-gold bg-accent px-2.5 font-semibold text-ink">{t("changed")}</span> : null}
                {item.accessible ? <span className="inline-flex items-center gap-1 text-ink"><Accessibility size={14} strokeWidth={1.5} />{t("accessibleRouteTag")}</span> : null}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
