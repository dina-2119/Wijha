import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Mic, Send, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../components/AppProvider";
import { WijhaLogo } from "../components/brand/WijhaLogo";
import { PageContainer } from "../components/app/Common";
import { guide } from "../data/guide";
import type { TranslationKey } from "../lib/i18n/types";
import { useToday } from "../lib/journey";
import { assistant, type Topic } from "../services/assistant";
import { speech } from "../services/speech";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/companion")({ head: () => pageHead("My companion | WIJHA", "Answers from your plan and the guide."), component: CompanionPage });

const suggestions: [Topic, TranslationKey][] = [["next", "suggestedNext"], ["bus", "suggestedBus"], ["changes", "suggestedChanges"], ["rest", "suggestedRest"], ["mina", "suggestedMina"], ["arafat", "suggestedArafat"]];

function CompanionPage() {
  const { t, state, nowMinutes } = useApp();
  const { activities, plan, original } = useToday();
  const [messages, setMessages] = useState<{ id: number; mine: boolean; text: string }[]>([]);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (messages.length) end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [messages]);
  const changeCount = plan && original && plan.busShift !== 0 ? (state.notifications[0]?.changes.length ?? 0) : 0;
  const ask = async (question: string, topic?: Topic) => {
    const answer = await assistant.ask(question, { activities, now: nowMinutes, changeCount, t }, topic);
    setMessages((previous) => [...previous, { id: previous.length, mine: true, text: question }, { id: previous.length + 1, mine: false, text: answer }]);
  };
  const submit = (event: FormEvent) => { event.preventDefault(); const question = text.trim(); if (!question) return; setText(""); void ask(question); };
  const voice = () => { if (!speech.isAvailable()) toast(t("voiceNotConnected")); };
  const roundButton = "flex h-12 w-12 shrink-0 items-center justify-center rounded-full";
  return (
    <PageContainer className="lg:grid lg:grid-cols-[1.5fr_1fr] lg:gap-14">
      <section className="flex flex-col lg:min-h-[calc(100dvh-5rem)]">
        <header className="flex items-start gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-gold bg-surface p-3"><WijhaLogo variant="mark" className="w-full" label={t("logoLabel")} /></span>
          <div className="min-w-0 flex-1"><h1 className="text-3xl font-bold text-ink">{t("assistantTitle")}</h1><p className="mt-1 text-lg text-ink">{t("assistantGreeting", { name: state.session?.name ?? "" })}</p></div>
          <button type="button" onClick={voice} aria-label={t("voiceGuidance")} title={t("voiceGuidance")} className={`${roundButton} border border-border bg-surface text-ink`}><Volume2 aria-hidden="true" size={21} strokeWidth={1.5} /></button>
        </header>
        <p className="mt-5 border-s-2 border-gold ps-4 text-sm leading-6 text-subtle">{t("assistantPrototype")}</p>
        <div className="mt-6 flex flex-wrap gap-2">{suggestions.map(([topic, key]) => <button key={key} type="button" onClick={() => void ask(t(key), topic)} className="min-h-12 rounded-full border border-border bg-surface px-4 py-2 text-start font-medium text-ink hover:border-gold">{t(key)}</button>)}</div>
        <div role="log" aria-live="polite" className="mt-7 flex-1 space-y-4">{messages.map((message) => <p key={message.id} className={`page-enter w-fit max-w-[88%] rounded-3xl px-5 py-3 text-base leading-7 ${message.mine ? "ms-auto rounded-ee-md bg-navy text-on-navy" : "rounded-es-md border border-border bg-surface text-ink"}`}>{message.text}</p>)}<div ref={end} className="scroll-mb-52 lg:scroll-mb-28" /></div>
        <form onSubmit={submit} className="sticky bottom-24 mt-6 flex items-center gap-1.5 rounded-full border border-input bg-surface p-1.5 soft-shadow lg:bottom-6">
          <input value={text} onChange={(event) => setText(event.target.value)} aria-label={t("askPlaceholder")} placeholder={t("askPlaceholder")} className="min-h-12 min-w-0 flex-1 rounded-full bg-transparent px-4 text-ink placeholder:text-subtle" />
          <button type="button" onClick={voice} aria-label={t("microphone")} className={`${roundButton} text-ink`}><Mic aria-hidden="true" size={21} strokeWidth={1.5} /></button>
          <button type="submit" disabled={!text.trim()} aria-label={t("send")} className={`${roundButton} bg-navy text-on-navy disabled:opacity-50`}><Send aria-hidden="true" size={19} strokeWidth={1.5} className="rtl:-scale-x-100" /></button>
        </form>
      </section>
      <aside className="mt-12 lg:mt-0">
        <h2 className="text-2xl font-bold text-ink">{t("knowledgeGuide")}</h2>
        <ul className="mt-4 divide-y divide-border border-y border-border">{guide.map((item) => <li key={item.id}><Link to="/guide" hash={item.id} className="flex min-h-20 items-center gap-4 py-3 text-lg font-semibold text-ink">{item.image ? <img src={item.image} alt="" loading="lazy" className="h-16 w-20 shrink-0 rounded-xl object-cover" /> : <span aria-hidden="true" className="h-16 w-20 shrink-0 rounded-xl border border-gold/50 bg-accent" />}{t(item.title)}</Link></li>)}</ul>
      </aside>
    </PageContainer>
  );
}
