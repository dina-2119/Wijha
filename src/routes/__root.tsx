import { createRootRoute, HeadContent, Link, Outlet, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { AppProvider, useApp } from "../components/AppProvider";
import { ActionButton } from "../components/app/Common";
import { AppFrame } from "../components/app/AppShell";
import { WijhaLogo } from "../components/brand/WijhaLogo";
import { Toaster } from "../components/ui/sonner";

export const Route = createRootRoute({ component: RootComponent, notFoundComponent: NotFound, errorComponent: ErrorScreen });

function RootComponent() {
  return <AppProvider><HeadContent /><AppFrame><Outlet /></AppFrame><Toaster position="top-center" /></AppProvider>;
}
function NotFound() {
  const { t } = useApp();
  return <div className="flex min-h-[80dvh] items-center justify-center px-6"><div className="max-w-md text-center"><WijhaLogo variant="mark" className="mx-auto h-24 w-52" label={t("logoLabel")} /><h1 className="mt-8 text-3xl font-bold text-ink">{t("notFoundTitle")}</h1><p className="mt-3 text-subtle">{t("notFoundBody")}</p><Link to="/" className="mt-7 inline-flex min-h-12 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground">{t("goHome")}</Link></div></div>;
}
function ErrorContent({ reset }: ErrorComponentProps) {
  const { t } = useApp();
  const router = useRouter();
  return <div className="flex min-h-dvh items-center justify-center px-6"><div className="max-w-md text-center"><WijhaLogo variant="mark" className="mx-auto h-24 w-52" label={t("logoLabel")} /><h1 className="mt-8 text-2xl font-bold text-ink">{t("errorTitle")}</h1><p className="mt-3 text-subtle">{t("errorBody")}</p><ActionButton className="mt-7" onClick={() => { void router.invalidate(); reset(); }}>{t("retry")}</ActionButton></div></div>;
}
function ErrorScreen(props: ErrorComponentProps) { return <AppProvider><ErrorContent {...props} /></AppProvider>; }
