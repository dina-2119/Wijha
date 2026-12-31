import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useApp } from "../components/AppProvider";
import { WijhaLogo } from "../components/brand/WijhaLogo";
import { AuthLayout } from "../components/app/AuthLayout";
import { ActionButton } from "../components/app/Common";
import { languages } from "../lib/i18n";
import type { Language } from "../lib/i18n/types";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/language")({ head: () => pageHead("Choose your language | WIJHA", "Choose the language of your WIJHA companion."), component: LanguagePage });

function LanguagePage() {
  const { state, setLanguage, t } = useApp();
  const [selected, setSelected] = useState<Language>(state.language);
  const navigate = useNavigate();
  const choose = (language: Language) => { setSelected(language); setLanguage(language); };
  return <AuthLayout>
    <div className="text-center"><WijhaLogo variant="mark" className="mx-auto h-24 w-52" label={t("logoLabel")} /><h1 className="mt-8 text-4xl font-bold text-ink">اختر لغتك</h1><p className="mt-1 text-xl text-subtle" dir="ltr">Choose your language</p></div>
    <div role="radiogroup" aria-label={t("chooseLanguage")} className="mt-9 space-y-3">
      {languages.map((language) => <button key={language.code} type="button" role="radio" aria-checked={selected === language.code} onClick={() => choose(language.code)} className={`flex min-h-16 w-full items-center justify-between rounded-2xl border-2 bg-surface px-5 text-start text-lg font-medium transition-colors ${selected === language.code ? "border-gold" : "border-border hover:border-primary/30"}`}><span lang={language.code}>{language.native}</span>{selected === language.code ? <Check aria-hidden="true" className="text-gold" size={22} strokeWidth={1.5} /> : <span className="h-5 w-5" />}</button>)}
    </div>
    <ActionButton className="mt-8 w-full" onClick={() => void navigate({ to: state.session ? "/home" : "/login" })}>{t("continue")}</ActionButton>
  </AuthLayout>;
}
