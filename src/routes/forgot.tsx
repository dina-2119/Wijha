import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "../components/AppProvider";
import { WijhaLogo } from "../components/brand/WijhaLogo";
import { AuthLayout } from "../components/app/AuthLayout";
import { BackLink } from "../components/app/Common";
import { pageHead } from "../lib/head";
export const Route = createFileRoute("/forgot")({ head: () => pageHead("Password recovery | WIJHA", "How password recovery works in the WIJHA prototype."), component: ForgotPage });
function ForgotPage() {
  const { t } = useApp();
  return <AuthLayout><WijhaLogo variant="mark" className="mx-auto h-24 w-52" label={t("logoLabel")} /><h1 className="mt-8 text-3xl font-bold text-ink">{t("forgotTitle")}</h1><p className="mt-4 text-lg leading-8 text-subtle">{t("forgotBody")}</p><div className="mt-8"><BackLink to="/login" label={t("backToLogin")} /></div></AuthLayout>;
}
