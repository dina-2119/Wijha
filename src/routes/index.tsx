import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useApp } from "../components/AppProvider";
import { WijhaLogo } from "../components/brand/WijhaLogo";
import { pageHead } from "../lib/head";
export const Route = createFileRoute("/")({ head: () => pageHead("وجهة | WIJHA", "Every journey has a companion."), component: Splash });
function Splash() {
  const { state, t } = useApp();
  const navigate = useNavigate();
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      if (state.languageChosen && state.session) void navigate({ to: "/home" });
      else if (state.languageChosen) void navigate({ to: "/login" });
      else void navigate({ to: "/language" });
    }, reduced ? 1000 : 2100);
    return () => window.clearTimeout(timer);
  }, [navigate, state.languageChosen, state.session]);
  return <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-8"><WijhaLogo variant="full" animated className="h-auto w-64 sm:w-80" label={t("logoLabel")} /><p className="splash-tag mt-5 text-lg font-medium text-ink">{t("tagline")}</p></div>;
}
