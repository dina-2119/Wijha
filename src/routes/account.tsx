import { useState, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../components/AppProvider";
import { ActionButton, PageContainer, PageTitle, QuietButton } from "../components/app/Common";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../components/ui/dialog";
import { formatDate } from "../lib/format";
import { languages } from "../lib/i18n";
import type { Language } from "../lib/i18n/types";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/account")({ head: () => pageHead("My account | WIJHA", "Your preferences and data."), component: AccountPage });

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="grid gap-4 border-t border-border py-7 lg:grid-cols-[18rem_1fr] lg:gap-12"><h2 className="text-xl font-bold text-ink">{title}</h2><div className="min-w-0">{children}</div></section>;
}

function AccountPage() {
  const { t, state, setLanguage, setFontScale, setNotificationsEnabled, updateAccount, signOut, deleteAllData } = useApp();
  const navigate = useNavigate();
  const judge = Boolean(state.session?.judge);
  const [name, setName] = useState(state.session?.name ?? "");
  const [email, setEmail] = useState(state.session?.email ?? "");
  const [confirming, setConfirming] = useState(false);
  const profile = state.profile;
  const field = "min-h-14 w-full rounded-xl border border-input bg-surface px-4 text-ink disabled:opacity-70";
  const link = "inline-flex min-h-12 items-center font-semibold text-ink underline decoration-gold underline-offset-4";
  const valid = name.trim() && /^\S+@\S+\.\S+$/.test(email);
  return (
    <PageContainer className="max-w-5xl">
      <PageTitle title={t("accountTitle")} />
      <Section title={t("profile")}>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); if (judge || !valid) return; updateAccount(name.trim(), email); toast.success(t("saved")); }}>
          <label><span className="mb-2 block font-semibold">{t("fullName")}</span><input value={name} disabled={judge} onChange={(event) => setName(event.target.value)} autoComplete="name" className={field} /></label>
          <label><span className="mb-2 block font-semibold">{t("email")}</span><input type="email" dir="ltr" value={email} disabled={judge} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className={field} /></label>
          {judge ? <p className="text-subtle sm:col-span-2">{t("judgeReadOnly")}</p> : <ActionButton type="submit" disabled={!valid} className="sm:w-fit">{t("save")}</ActionButton>}
        </form>
      </Section>
      <Section title={t("language")}><select aria-label={t("language")} value={state.language} onChange={(event) => setLanguage(event.target.value as Language)} className={`${field} sm:max-w-sm`}>{languages.map((language) => <option key={language.code} value={language.code}>{language.native}</option>)}</select></Section>
      <Section title={t("tripDetails")}>
        {profile ? <p className="text-lg text-ink"><b>{t(profile.tripType)}</b> · {formatDate(profile.arrivalDate, state.language)} – {formatDate(profile.departureDate, state.language)}</p> : null}
        <div className="flex flex-wrap gap-x-7">{judge ? <p className="mt-2 text-subtle">{t("judgeReadOnly")}</p> : <Link to="/onboarding" className={link}>{t("editTrip")}</Link>}<Link to="/support" className={link}>{t("specialNeeds")}</Link></div>
      </Section>
      <Section title={t("fontSize")}><div role="radiogroup" aria-label={t("fontSize")} className="grid gap-2 sm:grid-cols-3">{([100, 115, 130] as const).map((scale) => <button key={scale} type="button" role="radio" aria-checked={state.fontScale === scale} onClick={() => setFontScale(scale)} className={`min-h-14 rounded-xl border-2 bg-surface px-3 font-semibold text-ink ${state.fontScale === scale ? "border-gold" : "border-border"}`}>{t(`font${scale}`)}</button>)}</div></Section>
      <Section title={t("notificationSettings")}><button type="button" role="switch" aria-checked={state.notificationsEnabled} onClick={() => setNotificationsEnabled(!state.notificationsEnabled)} className="flex min-h-14 w-full items-center justify-between gap-4 text-start font-medium text-ink">{t("notificationsEnabled")}<span aria-hidden="true" className={`flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors ${state.notificationsEnabled ? "justify-end bg-navy" : "justify-start bg-input"}`}><span className="h-6 w-6 rounded-full bg-surface" /></span></button></Section>
      <Section title={t("privacy")}><p className="text-ink">{t("privacyBody")}</p><div className="mt-2 flex flex-wrap gap-x-7"><Link to="/credits" className={link}>{t("credits")}</Link>{judge ? null : <button type="button" onClick={() => setConfirming(true)} className="min-h-12 font-semibold text-destructive underline underline-offset-4">{t("deleteData")}</button>}</div></Section>
      <div className="border-t border-border py-7"><QuietButton onClick={() => { signOut(); void navigate({ to: "/login" }); }}><LogOut aria-hidden="true" className="rtl:-scale-x-100" />{t("signOut")}</QuietButton></div>
      <Dialog open={confirming} onOpenChange={setConfirming}><DialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-3xl bg-ivory p-6 text-start"><DialogTitle className="text-xl font-bold text-ink">{t("deleteData")}</DialogTitle><DialogDescription className="text-base text-ink">{t("deleteDataConfirm")}</DialogDescription><div className="grid grid-cols-2 gap-3"><ActionButton onClick={() => void deleteAllData().then(() => navigate({ to: "/language" }))}>{t("deleteData")}</ActionButton><QuietButton onClick={() => setConfirming(false)}>{t("cancel")}</QuietButton></div></DialogContent></Dialog>
    </PageContainer>
  );
}
