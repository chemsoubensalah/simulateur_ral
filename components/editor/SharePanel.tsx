"use client";

import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n/client";
import { colorName, getColor } from "@/lib/color/catalog";
import type { Surface } from "./types";
import { DownloadIcon, ImageIcon } from "./icons";

type Props = {
  surfaces: Surface[];
  onDownload: () => void;
  /** Change the colour of a surface (goes back to the colour step). */
  onEdit: (id: string) => void;
  onNewPhoto: () => void;
  /** Nothing painted yet: back to the walls step. */
  onBack: () => void;
  /** Extra sections (quantities, sending to the shop). */
  children?: ReactNode;
};

/** Last step: the chosen colours at a glance, save the picture, send the choice. */
export function SharePanel({ surfaces, onDownload, onEdit, onNewPhoto, onBack, children }: Props) {
  const { t, locale } = useI18n();
  const painted = surfaces.filter((s) => s.coverage > 0 && s.hex && s.visible);

  if (painted.length === 0)
    return (
      <section className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-white px-5 py-8 text-center" data-testid="share-empty">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5V9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 9z" />
            <path d="M16 7h2.5A1.5 1.5 0 0 1 20 8.5v3a1.5 1.5 0 0 1-1.5 1.5H11v2" />
            <rect x="9.5" y="15" width="3" height="5.5" rx="1" />
          </svg>
        </span>
        <h2 className="text-lg font-bold">{t("steps.emptyTitle")}</h2>
        <p className="max-w-[34ch] text-sm text-muted">{t("steps.emptyText")}</p>
        <button
          type="button"
          onClick={onBack}
          data-testid="share-back"
          className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700"
        >
          <span aria-hidden className="ltr:-scale-x-100">
            →
          </span>
          {t("steps.backToWalls")}
        </button>
      </section>
    );

  return (
    <section aria-labelledby="share-title" className="flex flex-col gap-5">
      <p className="text-base font-medium">{t("steps.shareHint")}</p>

      <div className="flex flex-col gap-2">
        <h2 id="share-title" className="text-lg font-bold">
          {t("steps.summary")}
        </h2>
        <ul className="flex flex-col gap-2" data-testid="color-summary">
          {painted.map((s) => {
            const paint = s.paintId ? getColor(s.paintId) : undefined;
            return (
              <li key={s.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                <span className="h-14 w-14 shrink-0 rounded-xl border border-black/10" style={{ background: s.hex! }} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-muted">{s.name}</p>
                  <p className="truncate text-lg font-bold" dir="ltr">
                    {paint?.code ?? s.hex}
                  </p>
                  {paint && <p className="truncate text-sm">{colorName(paint, locale)}</p>}
                  <p className="text-xs text-muted">{t(`color.${s.finish}`)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onEdit(s.id)}
                  className="min-h-11 shrink-0 rounded-xl border border-ink/70 px-3 text-sm font-semibold text-ink hover:bg-canvas"
                >
                  {t("color.change")}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {children}

      <button
        type="button"
        onClick={onDownload}
        data-testid="download-big"
        className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 text-lg font-bold text-white shadow-sm hover:bg-brand-700"
      >
        <DownloadIcon width={22} height={22} /> {t("editor.download")}
      </button>

      <p className="text-xs text-muted">{t("color.approximate")}</p>

      <button
        type="button"
        onClick={onNewPhoto}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-white px-5 font-semibold hover:bg-black/5"
      >
        <ImageIcon width={20} height={20} /> {t("steps.newPhoto")}
      </button>
    </section>
  );
}
