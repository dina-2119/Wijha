import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ImagePlus, Images, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../components/AppProvider";
import { ActionButton, EmptyState, PageContainer, QuietButton, Tag } from "../components/app/Common";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../components/ui/dialog";
import { photos } from "../data/photos";
import { formatDate } from "../lib/format";
import type { TranslationKey } from "../lib/i18n/types";
import { useToday } from "../lib/journey";
import { deletePhoto, getPhoto, savePhoto } from "../lib/memory-db";
import type { MemoryEntry } from "../lib/planner/types";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/memories")({ head: () => pageHead("My memories | WIJHA", "A private album of your journey."), component: MemoriesPage });

const stageKeys: TranslationKey[] = ["stageMakkah", "stageMina", "stageArafat", "stageMuzdalifah", "stageMadinah", "stageUmrah"];

async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("encode"))), "image/jpeg", 0.85));
}

function useObjectUrl(blob: Blob | null) {
  const [url, setUrl] = useState<string>();
  useEffect(() => { if (!blob) { setUrl(undefined); return; } const next = URL.createObjectURL(blob); setUrl(next); return () => URL.revokeObjectURL(next); }, [blob]);
  return url;
}

function MemoryImage({ memory, className }: { memory: MemoryEntry; className: string }) {
  const { t } = useApp();
  const [blob, setBlob] = useState<Blob | null>(null);
  useEffect(() => { let live = true; if (memory.photoId) void getPhoto(memory.photoId).then((next) => { if (live) setBlob(next); }).catch(() => undefined); return () => { live = false; }; }, [memory.photoId]);
  const url = useObjectUrl(blob) ?? memory.assetUrl;
  return url ? <img src={url} alt={memory.note || t("memoryOf", { stage: t(memory.stageKey) })} className={className} /> : <span className={`block bg-accent ${className}`} />;
}

function MemoriesPage() {
  const { t, state, deleteMemory } = useApp();
  const [form, setForm] = useState<MemoryEntry | "new" | null>(null);
  const [viewing, setViewing] = useState<MemoryEntry | null>(null);
  const [removing, setRemoving] = useState<MemoryEntry | null>(null);
  const caption = (memory: MemoryEntry) => memory.note || t("memoryOf", { stage: t(memory.stageKey) });
  const dates = [...new Set(state.memories.map((memory) => memory.date))].sort().reverse();
  const remove = () => { if (!removing) return; if (removing.photoId) void deletePhoto(removing.photoId); deleteMemory(removing.id); setRemoving(null); setViewing(null); };
  const add = <ActionButton onClick={() => setForm("new")}><ImagePlus aria-hidden="true" />{t("addMemory")}</ActionButton>;
  return (
    <div>
      <header className="relative h-[46vw] max-h-[420px] min-h-[260px] overflow-hidden"><img src={photos.nabawi} alt={t("nabawi")} className="h-full w-full object-cover object-[60%_65%]" /><div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" /><div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-6 text-on-navy sm:px-8 lg:px-12"><h1 className="text-4xl font-bold sm:text-5xl">{t("memoriesTitle")}</h1><p className="mt-1 text-on-navy/85">{t("localOnly")}</p></div></header>
      <PageContainer>
        {state.memories.length ? <><div className="flex justify-end">{add}</div>{dates.map((date) => <section key={date} className="mt-8"><h2 className="mb-4 flex items-center gap-4 text-xl font-bold text-ink">{formatDate(date, state.language)}<span aria-hidden="true" className="h-px flex-1 bg-gold/60" /></h2>
          <div className="memory-grid">{state.memories.filter((memory) => memory.date === date).map((memory) => <button key={memory.id} type="button" onClick={() => setViewing(memory)} className="group min-w-0 text-start"><span className="block overflow-hidden rounded-2xl"><MemoryImage memory={memory} className="memory-image w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" /></span><span className="mt-2 block truncate font-semibold text-ink">{caption(memory)}</span><span className="flex items-center gap-2 text-sm text-subtle">{t(memory.stageKey)}{memory.sample ? <Tag gold>{t("sample")}</Tag> : null}</span></button>)}</div></section>)}</>
          : <EmptyState icon={<Images size={44} strokeWidth={1.25} />} title={t("emptyMemoriesTitle")} body={t("emptyMemoriesBody")} action={add} />}
      </PageContainer>
      <Dialog open={form !== null} onOpenChange={(open) => { if (!open) setForm(null); }}><DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-3xl bg-ivory p-6 text-start">{form ? <MemoryForm memory={form === "new" ? null : form} onDone={() => { setForm(null); setViewing(null); }} /> : null}</DialogContent></Dialog>
      <Dialog open={viewing !== null && form === null} onOpenChange={(open) => { if (!open) setViewing(null); }}><DialogContent className="flex h-[100dvh] w-full max-w-none flex-col gap-0 border-0 bg-navy p-0 text-start text-on-navy sm:rounded-none">{viewing ? <>
        <MemoryImage memory={viewing} className="min-h-0 w-full flex-1 object-contain" />
        <div className="mx-auto w-full max-w-3xl p-6"><DialogTitle className="text-2xl font-bold leading-snug">{caption(viewing)}</DialogTitle><DialogDescription className="mt-1 text-on-navy/80">{formatDate(viewing.date, state.language)} · {t(viewing.stageKey)}</DialogDescription>
          <div className="mt-5 flex gap-3"><QuietButton onClick={() => setForm(viewing)}><Pencil aria-hidden="true" />{t("edit")}</QuietButton><button type="button" onClick={() => setRemoving(viewing)} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-on-navy/40 px-5 font-semibold"><Trash2 aria-hidden="true" size={17} strokeWidth={1.5} />{t("deleteMemory")}</button></div></div>
      </> : null}</DialogContent></Dialog>
      <Dialog open={removing !== null} onOpenChange={(open) => { if (!open) setRemoving(null); }}><DialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-3xl bg-ivory p-6 text-start"><DialogTitle className="text-xl font-bold text-ink">{t("deleteMemory")}</DialogTitle><DialogDescription className="text-base text-ink">{t("deleteMemoryConfirm")}</DialogDescription><div className="grid grid-cols-2 gap-3"><ActionButton onClick={remove}>{t("deleteMemory")}</ActionButton><QuietButton onClick={() => setRemoving(null)}>{t("cancel")}</QuietButton></div></DialogContent></Dialog>
    </div>
  );
}

function MemoryForm({ memory, onDone }: { memory: MemoryEntry | null; onDone: () => void }) {
  const { t, addMemory, updateMemory } = useApp();
  const { plan } = useToday();
  const [blob, setBlob] = useState<Blob | null>(null);
  const [note, setNote] = useState(memory?.note ?? "");
  const [date, setDate] = useState(memory?.date ?? plan?.date ?? "2027-05-14");
  const [stageKey, setStageKey] = useState<TranslationKey>(memory?.stageKey ?? "stageMakkah");
  const [error, setError] = useState(false);
  const preview = useObjectUrl(blob);
  const choose = async (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; try { setBlob(await compress(file)); setError(false); } catch { setError(true); } };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!blob && !memory) { setError(true); return; }
    const entry: MemoryEntry = { ...(memory ?? { id: crypto.randomUUID() }), note: note.trim(), date, stageKey };
    try {
      if (blob) { const old = memory?.photoId; entry.photoId = crypto.randomUUID(); delete entry.assetUrl; delete entry.sample; await savePhoto(entry.photoId, blob); if (old) void deletePhoto(old); }
    } catch { setError(true); return; }
    if (memory) updateMemory(entry); else addMemory(entry);
    toast.success(t("memorySaved")); onDone();
  };
  const field = "min-h-14 w-full rounded-xl border border-input bg-surface px-4 text-ink";
  return <form onSubmit={(event) => void save(event)} className="space-y-5">
    <DialogTitle className="text-2xl font-bold text-ink">{t(memory ? "editMemory" : "addMemory")}</DialogTitle><DialogDescription className="sr-only">{t("emptyMemoriesBody")}</DialogDescription>
    <label className="relative flex min-h-44 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-gold bg-surface text-center font-semibold text-ink focus-within:ring-2 focus-within:ring-gold">
      {preview ? <img src={preview} alt="" className="max-h-72 w-full object-cover" /> : memory ? <MemoryImage memory={memory} className="max-h-72 w-full object-cover" /> : <span className="p-6"><ImagePlus aria-hidden="true" className="mx-auto mb-2 text-gold" size={32} strokeWidth={1.5} />{t("choosePhoto")}</span>}
      <input type="file" accept="image/*" aria-label={t("choosePhoto")} onChange={(event) => void choose(event)} className="absolute inset-0 cursor-pointer opacity-0" />
    </label>
    {error ? <p role="alert" className="text-destructive">{t("photoRequired")}</p> : null}
    <label className="block"><span className="mb-2 block font-semibold text-ink">{t("note")}</span><textarea value={note} maxLength={400} rows={3} placeholder={t("notePlaceholder")} onChange={(event) => setNote(event.target.value)} className={`${field} py-3`} /></label>
    <div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-2 block font-semibold text-ink">{t("date")}</span><input type="date" required value={date} onChange={(event) => { if (event.target.value) setDate(event.target.value); }} className={field} /></label>
      <label className="block"><span className="mb-2 block font-semibold text-ink">{t("stage")}</span><select value={stageKey} onChange={(event) => setStageKey(event.target.value as TranslationKey)} className={field}>{stageKeys.map((key) => <option key={key} value={key}>{t(key)}</option>)}</select></label></div>
    <div className="grid grid-cols-2 gap-3"><ActionButton type="submit">{t("saveMemory")}</ActionButton><QuietButton onClick={onDone}>{t("cancel")}</QuietButton></div>
  </form>;
}
