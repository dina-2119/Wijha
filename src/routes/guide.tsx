import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { useApp } from "../components/AppProvider";
import { BackLink, PageContainer, PageTitle } from "../components/app/Common";
import { guide } from "../data/guide";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/guide")({ head: () => pageHead("Knowledge guide | WIJHA", "Short, neutral notes on the places of the journey."), component: GuidePage });

function GuidePage() {
  const { t } = useApp();
  return <PageContainer><BackLink to="/home" label={t("home")} /><PageTitle title={t("guideTitle")} description={t("guideIntro")} />
    <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">{guide.map((item) => <article key={item.id} id={item.id} className="scroll-mt-6 border-t border-gold pt-6">
      {item.image ? <img src={item.image} alt={t(item.title)} loading="lazy" className="mb-5 aspect-[16/9] w-full rounded-2xl object-cover" /> : null}
      <h2 className="text-2xl font-bold text-ink">{t(item.title)}</h2><p className="mt-2 text-lg leading-8 text-ink">{t(item.body)}</p>
      <a href={item.source} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-12 items-center gap-2 font-semibold text-ink underline decoration-gold underline-offset-4"><ExternalLink aria-hidden="true" size={17} strokeWidth={1.5} />{t("openSource")}: {t(item.sourceKey)}</a>
    </article>)}</div><p className="mt-10 text-sm text-subtle">{t("officialGuidesNote")}</p></PageContainer>;
}
