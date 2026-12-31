import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "../components/AppProvider";
import { BackLink, PageContainer, PageTitle, SectionTitle } from "../components/app/Common";
import { contentSources, photoCredits } from "../data/credits";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/credits")({ head: () => pageHead("Credits | WIJHA", "Photo licences and content sources."), component: CreditsPage });

function CreditsPage() {
  const { t, state } = useApp();
  const link = "inline-flex min-h-12 items-center font-semibold text-ink underline decoration-gold underline-offset-4";
  return <PageContainer className="max-w-5xl"><BackLink to={state.session ? "/account" : "/login"} label={t("back")} /><PageTitle title={t("creditsTitle")} description={t("creditsIntro")} />
    <ul className="grid gap-8 sm:grid-cols-2">{photoCredits.map((photo) => <li key={photo.id}><img src={photo.url} alt="" loading="lazy" className="aspect-[16/9] w-full rounded-2xl object-cover" /><p dir="ltr" className="mt-3 text-start font-semibold text-ink rtl:text-end">{photo.title}</p><p className="text-subtle">{t("author")}: <bdi>{photo.author}</bdi> · {t("license")}: <bdi>{photo.licence}</bdi></p><a href={photo.link} target="_blank" rel="noreferrer" className={link}>{t("source")}: Wikimedia Commons</a></li>)}</ul>
    <section className="mt-12"><SectionTitle>{t("contentCredits")}</SectionTitle><ul>{contentSources.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer" className={link}>{t(source.titleKey)}</a></li>)}<li><a href="https://quran.com/2/197" target="_blank" rel="noreferrer" className={link}>البقرة: 197</a></li></ul></section>
  </PageContainer>;
}
