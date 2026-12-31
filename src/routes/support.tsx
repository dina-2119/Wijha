import { createFileRoute } from "@tanstack/react-router";
import { Check, Phone } from "lucide-react";
import { useApp } from "../components/AppProvider";
import { BackLink, ChoiceCard, PageContainer, PageTitle, SectionTitle } from "../components/app/Common";
import type { SupportNeed } from "../lib/planner/types";
import type { TranslationKey } from "../lib/i18n/types";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/support")({ head: () => pageHead("Support | WIJHA", "Support needs and help numbers."), component: SupportPage });
const needs: [SupportNeed, TranslationKey][] = [["hearing", "hearing"], ["vision", "vision"], ["companion", "companionNeed"], ["largeText", "largeText"], ["medication", "medication"]];

function SupportPage() {
  const { t, state, updateProfile, setFontScale } = useApp();
  const profile = state.profile;
  const toggle = (need: SupportNeed) => { if (!profile) return; const on = profile.supportNeeds.includes(need); updateProfile({ ...profile, supportNeeds: on ? profile.supportNeeds.filter((item) => item !== need) : [...profile.supportNeeds, need] }); if (need === "largeText") setFontScale(on ? 100 : 130); };
  return <PageContainer className="max-w-5xl"><BackLink to="/home" label={t("home")} /><PageTitle title={t("supportTitle")} />
    <div className="grid gap-4 sm:grid-cols-2">{([["911", "emergency"], ["937", "ministryHealth"]] as const).map(([number, label]) => <a key={number} href={`tel:${number}`} className="flex min-h-24 items-center gap-5 rounded-3xl bg-navy p-6 text-on-navy"><Phone aria-hidden="true" strokeWidth={1.5} className="text-gold" /><span className="flex-1 text-lg font-semibold">{t(label)}</span><bdi className="text-3xl font-bold">{number}</bdi></a>)}</div>
    <section className="mt-10"><SectionTitle>{t("editSupportNeeds")}</SectionTitle><div className="grid gap-3 sm:grid-cols-2">{needs.map(([need, label]) => { const on = Boolean(profile?.supportNeeds.includes(need)); return <ChoiceCard key={need} selected={on} onClick={() => toggle(need)}><span>{t(label)}</span>{on ? <Check aria-hidden="true" size={20} /> : null}</ChoiceCard>; })}</div></section>
  </PageContainer>;
}
