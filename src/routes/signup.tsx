import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useApp } from "../components/AppProvider";
import { WijhaLogo } from "../components/brand/WijhaLogo";
import { AuthLayout } from "../components/app/AuthLayout";
import { ActionButton, BackLink } from "../components/app/Common";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/signup")({ head: () => pageHead("Create account | WIJHA", "Create a local WIJHA demo profile."), component: SignupPage });

function SignupPage() {
  const { t, signIn } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState(""); const [visible, setVisible] = useState(false); const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next["name"] = t("nameRequired");
    if (!email) next["email"] = t("emailRequired"); else if (!/^\S+@\S+\.\S+$/.test(email)) next["email"] = t("emailInvalid");
    if (!password) next["password"] = t("passwordRequired"); else if (password.length < 6) next["password"] = t("passwordShort");
    if (confirm !== password) next["confirm"] = t("passwordMismatch");
    setErrors(next); setPassword(""); setConfirm("");
    if (Object.keys(next).length) return;
    signIn(name.trim(), email); void navigate({ to: "/onboarding" });
  };
  return <AuthLayout>
    <WijhaLogo variant="full" className="mx-auto h-36 w-44" label={t("logoLabel")} />
    <h1 className="mt-3 text-center text-3xl font-bold text-ink">{t("createAccount")}</h1>
    <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
      <label className="block"><span className="mb-2 block font-semibold">{t("fullName")}</span><input value={name} onChange={(event) => setName(event.target.value)} className="min-h-14 w-full rounded-xl border border-input bg-surface px-4" autoComplete="name" />{errors["name"] ? <span className="mt-1 block text-sm text-destructive">{errors["name"]}</span> : null}</label>
      <label className="block"><span className="mb-2 block font-semibold">{t("email")}</span><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" className="min-h-14 w-full rounded-xl border border-input bg-surface px-4" dir="ltr" autoComplete="email" />{errors["email"] ? <span className="mt-1 block text-sm text-destructive">{errors["email"]}</span> : null}</label>
      <label className="block"><span className="mb-2 block font-semibold">{t("password")}</span><div className="relative"><input value={password} onChange={(event) => setPassword(event.target.value)} type={visible ? "text" : "password"} className="min-h-14 w-full rounded-xl border border-input bg-surface px-4 pe-14" dir="ltr" autoComplete="new-password" /><button type="button" onClick={() => setVisible((value) => !value)} aria-label={visible ? t("hidePassword") : t("showPassword")} className="absolute end-1 top-1/2 flex min-h-12 min-w-12 -translate-y-1/2 items-center justify-center">{visible ? <EyeOff size={20} /> : <Eye size={20} />}</button></div>{errors["password"] ? <span className="mt-1 block text-sm text-destructive">{errors["password"]}</span> : null}</label>
      <label className="block"><span className="mb-2 block font-semibold">{t("confirmPassword")}</span><input value={confirm} onChange={(event) => setConfirm(event.target.value)} type={visible ? "text" : "password"} className="min-h-14 w-full rounded-xl border border-input bg-surface px-4" dir="ltr" autoComplete="new-password" />{errors["confirm"] ? <span className="mt-1 block text-sm text-destructive">{errors["confirm"]}</span> : null}</label>
      <p className="text-sm text-subtle">{t("demoNotice")}</p>
      <ActionButton type="submit" className="w-full">{t("createAccount")}</ActionButton>
    </form>
    <p className="mt-5 text-center text-subtle">{t("haveAccount")} <Link to="/login" className="font-bold text-primary">{t("signIn")}</Link></p>
    <div className="mt-3 text-center"><BackLink to="/login" label={t("back")} /></div>
  </AuthLayout>;
}
