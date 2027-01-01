import { useEffect, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Home, Route as RouteIcon, MessageCircle, Images, UserRound } from "lucide-react";
import { useApp } from "../AppProvider";
import { WijhaLogo } from "../brand/WijhaLogo";

const protectedPaths = ["/home", "/journey", "/companion", "/guide", "/memories", "/account", "/notifications", "/support"];
const noChromePaths = ["/", "/language", "/login", "/signup", "/forgot", "/onboarding"];

export function AppFrame({ children }: { children: ReactNode }) {
  const { state, hydrated, t } = useApp();
  const path = useRouterState({ select: (router) => router.location.pathname });
  const navigate = useNavigate();
  const isProtected = protectedPaths.includes(path);
  const hasChrome = !noChromePaths.includes(path) && (path !== "/credits" || Boolean(state.session));

  useEffect(() => {
    if (hydrated && isProtected && !state.session) void navigate({ to: "/login" });
  }, [hydrated, isProtected, state.session, navigate]);

  if (!hydrated) {
    return <div className="flex min-h-screen items-center justify-center bg-ivory"><WijhaLogo variant="mark" className="h-24 w-52" label={t("logoLabel")} /></div>;
  }
  if (isProtected && !state.session) return null;

  return (
    <>
      <a href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById("main-content")?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">{t("skipToContent")}</a>
      {hasChrome ? <AppNavigation /> : null}
      <main id="main-content" tabIndex={-1} className={`route-content outline-none ${hasChrome ? "pb-28 lg:ms-24 lg:pb-0" : ""}`}>
        <div key={path} className="page-enter">{children}</div>
      </main>
    </>
  );
}

function AppNavigation() {
  const { t, state } = useApp();
  const path = useRouterState({ select: (router) => router.location.pathname });
  const items = [
    { to: "/home" as const, key: "home" as const, icon: Home },
    { to: "/journey" as const, key: "journey" as const, icon: RouteIcon },
    { to: "/companion" as const, key: "companion" as const, icon: MessageCircle },
    { to: "/memories" as const, key: "memories" as const, icon: Images },
    { to: "/account" as const, key: "account" as const, icon: UserRound },
  ];
  return (
    <nav aria-label={t("mainNavigation")} className="fixed inset-x-0 bottom-0 z-40 border-t border-on-navy/10 bg-navy pb-[env(safe-area-inset-bottom)] text-on-navy lg:inset-y-0 lg:inset-x-auto lg:start-0 lg:w-24 lg:border-e lg:border-t-0 lg:pb-0">
      <div className="grid grid-cols-5 lg:flex lg:h-full lg:flex-col lg:justify-center lg:gap-4">
        {items.map(({ to, key, icon: Icon }) => {
          const active = path === to;
          return (
            <Link key={key} to={to} aria-current={active ? "page" : undefined} className={`flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors lg:min-h-[76px] lg:text-xs ${active ? "text-gold" : "text-on-navy/70 hover:text-on-navy"}`}>
              <Icon aria-hidden="true" size={22} strokeWidth={1.5} />
              <span className="truncate">{t(key)}</span>
            </Link>
          );
        })}
      </div>
      {state.session?.judge ? <span className="sr-only">{t("judgeBadge")}</span> : null}
    </nav>
  );
}
