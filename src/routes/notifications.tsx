import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { useApp } from "../components/AppProvider";
import { BackLink, EmptyState, PageContainer, PageTitle, Time } from "../components/app/Common";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/notifications")({ head: () => pageHead("Notifications | WIJHA", "Changes to your plan."), component: NotificationsPage });

function NotificationsPage() {
  const { t, state, markNotificationsRead } = useApp();
  useEffect(() => { markNotificationsRead(); }, [markNotificationsRead]);
  return <PageContainer className="max-w-4xl"><BackLink to="/home" label={t("home")} /><PageTitle title={t("notifications")} />
    {state.notifications.length ? <div className="space-y-10">{state.notifications.map((item) => <article key={item.id} className="border-t border-gold pt-5"><h2 className="text-xl font-bold text-ink">{t("planChangeTitle", { day: item.day })}</h2><p className="text-subtle">{t("busTime")}: <bdi dir="ltr"><Time minutes={600} /> → <Time minutes={600 + item.shift} /></bdi></p>
      <ul className="mt-3 divide-y divide-border">{item.changes.map((change) => { const activity = state.originalPlans[String(item.day)]?.activities.find((entry) => entry.id === change.id); return activity ? <li key={change.id} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto]"><span className="font-semibold text-ink">{t(activity.titleKey)}</span><span className="text-ink">{change.type === "deferred" ? t("deferred") : <bdi dir="ltr"><Time minutes={change.from.start} /> → <Time minutes={change.to.start} className="font-bold" /></bdi>}</span><span className="text-sm text-subtle">{t(change.reasonKey)}</span></li> : null; })}</ul></article>)}</div>
      : <EmptyState icon={<Bell size={40} strokeWidth={1.25} />} title={t("noChanges")} body={t("noNotifications")} />}
  </PageContainer>;
}
