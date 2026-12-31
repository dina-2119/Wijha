import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useApp } from "../components/AppProvider";
import { WijhaLogo } from "../components/brand/WijhaLogo";
import { AuthLayout } from "../components/app/AuthLayout";
import { ActionButton, BackLink } from "../components/app/Common";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/login")({ head: () => pageHead("Sign in | WIJHA", "Sign in to your local WIJHA demo companion."), component: LoginPage });

function LoginPage() {
  const { t, signIn, startJudge, state } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState(state.session?.email ?? "");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: { email?: string; password?: string } = {};
    if (!email) next.email = t("emailRequired");
    else if (!/^\S+@\S+\.\S+$/.test(email)) next.email = t("emailInvalid");
    if (!password) next.password = t("passwordRequired");
    else if (password.length < 6) next.password = t("passwordShort");
    setErrors(next);
    setPassword("");
    if (Object.keys(next).length > 0) return;
    const name = email.split("@")[0] || "WIJHA";
    signIn(name, email);
    void navigate({ to: state.profile ? "/home" : "/onboarding" });
  };
  const judge = () => { setPassword(""); startJudge(); void navigate({ to: "/home" }); };
  return <AuthLayout>
    <WijhaLogo variant="full" className="mx-auto h-44 w-52" label={t("logoLabel")} />
    <div className="mt-3 text-center"><h1 className="text-3xl font-bold text-ink">{t("welcome")}</h1><p className="mt-2 text-lg text-subtle">{t("loginSubtitle")}</p></div>
    <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
      <div><label htmlFor="login-email" className="mb-2 block font-semibold text-ink">{t("email")}</label><div className="relative"><Mail aria-hidden="true" size={20} strokeWidth={1.5} className="absolute start-4 top-1/2 -translate-y-1/2 text-subtle" /><input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="min-h-14 w-full rounded-xl border border-input bg-surface ps-12 pe-4 text-ink" dir="ltr" /></div>{errors.email ? <p className="mt-1 text-sm text-destructive">{errors.email}</p> : null}</div>
      <div><label htmlFor="login-password" className="mb-2 block font-semibold text-ink">{t("password")}</label><div className="relative"><input id="login-password" type={visible ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="min-h-14 w-full rounded-xl border border-input bg-surface px-4 pe-14 text-ink" dir="ltr" /><button type="button" aria-label={visible ? t("hidePassword") : t("showPassword")} onClick={() => setVisible((value) => !value)} className="absolute end-1 top-1/2 flex min-h-12 min-w-12 -translate-y-1/2 items-center justify-center text-subtle">{visible ? <EyeOff size={20} strokeWidth={1.5} /> : <Eye size={20} strokeWidth={1.5} />}</button></div>{errors.password ? <p className="mt-1 text-sm text-destructive">{errors.password}</p> : null}</div>
      <div className="text-end"><Link to="/forgot" className="inline-flex min-h-12 items-center font-semibold text-primary hover:underline">{t("forgotPassword")}</Link></div>
      <ActionButton type="submit" className="w-full">{t("signIn")}</ActionButton>
    </form>
    <p className="mt-5 text-center text-sm text-subtle">{t("demoNotice")}</p>
    <p className="mt-5 text-center text-base text-subtle">{t("noAccount")} <Link to="/signup" className="font-bold text-primary hover:underline">{t("createAccount")}</Link></p>
    <div className="my-6 h-px bg-border" />
    <button type="button" onClick={judge} className="min-h-12 w-full rounded-xl border border-gold/60 bg-accent px-4 font-semibold text-ink">{t("judgeDemo")}</button>
    <div className="mt-4 text-center"><BackLink to="/language" label={t("language")} /></div>
  </AuthLayout>;
}
