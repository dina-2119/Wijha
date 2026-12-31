import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useApp } from "../AppProvider";
import { Button } from "../ui/button";

export function PageContainer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 sm:py-10 lg:px-12 ${className}`}>{children}</div>;
}

export function PageTitle({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold leading-tight text-ink sm:text-4xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-base text-subtle">{description}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-bold text-ink sm:text-2xl">{children}</h2>{action}</div>;
}

export function GoldRule({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`h-px w-12 bg-gold ${className}`} />;
}

export function Tag({ children, gold = false }: { children: ReactNode; gold?: boolean }) {
  return <span className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-sm font-medium ${gold ? "border-gold/50 bg-accent text-ink" : "border-border bg-surface text-subtle"}`}>{children}</span>;
}

export function BackLink({ to, label }: { to: "/login" | "/home" | "/account" | "/language"; label: string }) {
  return <Link to={to} className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-primary hover:underline"><ChevronLeft aria-hidden="true" size={18} className="rtl:rotate-180" />{label}</Link>;
}

export function ActionButton({ children, onClick, type = "button", disabled = false, className = "" }: { children: ReactNode; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean; className?: string }) {
  return <Button type={type} onClick={onClick} disabled={disabled} className={`min-h-12 rounded-xl bg-primary px-5 text-base font-semibold text-primary-foreground hover:bg-primary/90 ${className}`}>{children}</Button>;
}

export function QuietButton({ children, onClick, disabled = false, className = "", type = "button" }: { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string; type?: "button" | "submit" }) {
  return <Button type={type} variant="outline" onClick={onClick} disabled={disabled} className={`min-h-12 rounded-xl border-border bg-surface px-5 text-base font-semibold text-ink hover:bg-accent ${className}`}>{children}</Button>;
}

export function ChoiceCard({ selected, onClick, children, disabled = false }: { selected: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return <button type="button" disabled={disabled} onClick={onClick} aria-pressed={selected} className={`flex min-h-14 w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-start text-base font-medium transition-colors ${selected ? "border-gold bg-accent text-ink" : "border-border bg-surface text-ink hover:border-primary/30"} disabled:opacity-60`}>{children}</button>;
}

export function Time({ minutes, className = "" }: { minutes: number; className?: string }) {
  const value = `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  return <bdi dir="ltr" className={className}>{value}</bdi>;
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-surface/50 px-6 py-14 text-center"><div className="mb-4 text-gold">{icon}</div><h2 className="text-xl font-bold text-ink">{title}</h2><p className="mt-2 max-w-md text-subtle">{body}</p>{action ? <div className="mt-6">{action}</div> : null}</div>;
}
