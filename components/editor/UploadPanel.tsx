"use client";

import { useRef, useState, type DragEvent } from "react";
import { useI18n } from "@/lib/i18n/client";
import { CameraIcon, ImageIcon } from "./icons";

export const SAMPLES = [
  { id: "room", src: "/samples/room.jpg", labelKey: "upload.sampleRoom" },
  { id: "facade", src: "/samples/facade.jpg", labelKey: "upload.sampleFacade" },
] as const;

type Props = {
  busy: boolean;
  error: string | null;
  /** A saved session that can be continued (shown above the upload area). */
  resume?: { thumbUrl: string; savedAt: number; onResume: () => void } | null;
  onFile: (file: File) => void;
  onSample: (src: string) => void;
};

const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";

export function UploadPanel({ busy, error, resume, onFile, onSample }: Props) {
  const { t, locale } = useI18n();
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  }

  const tipIcons = [
    // daylight
    <svg key="sun" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
    </svg>,
    // step back: the whole wall in the frame
    <svg key="frame" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
      <path d="M8 9h8v6H8z" />
    </svg>,
    // phone held straight
    <svg key="level" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M3 12h2M19 12h2M10 18h4" />
    </svg>,
  ];

  return (
    <section className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:pt-12" aria-labelledby="upload-title">
      {resume && !busy && (
        <div className="mb-8 flex items-center gap-4 rounded-[var(--radius-panel)] bg-white p-3 pe-4 shadow-[0_12px_32px_-20px_rgba(35,31,32,0.5)] ring-1 ring-line" data-testid="resume">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resume.thumbUrl} alt="" className="h-20 w-24 shrink-0 rounded-xl object-cover sm:w-28" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{t("upload.resumeTitle")}</p>
            <p className="text-sm text-muted">
              {t("upload.resumeText")}
              <span className="mt-0.5 block tabular-nums" dir="auto">
                {new Intl.DateTimeFormat(locale === "ar" ? "ar-u-nu-latn" : locale, { dateStyle: "medium", timeStyle: "short" }).format(resume.savedAt)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={resume.onResume}
            data-testid="resume-button"
            className="min-h-12 shrink-0 rounded-full bg-brand-600 px-5 font-semibold text-white transition-colors hover:bg-brand-700"
          >
            {t("upload.resume")}
          </button>
        </div>
      )}

      <h1 id="upload-title" className="text-balance text-3xl font-bold sm:text-4xl">
        {t("upload.title")}
      </h1>
      <p className="mt-2 text-lg text-muted">{t("upload.hint")}</p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`mt-6 rounded-[var(--radius-panel)] border-2 border-dashed p-3 transition-colors sm:p-4 ${dragging ? "border-brand-500 bg-brand-50" : "border-line bg-white"}`}
      >
        {busy ? (
          <p role="status" className="flex min-h-36 items-center justify-center gap-3 text-lg font-medium text-ink">
            <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-brand-600 border-t-transparent" aria-hidden />
            {t("upload.processing")}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl bg-brand-600 px-4 text-lg font-semibold text-white transition-colors hover:bg-brand-700"
            >
              <CameraIcon width={36} height={36} /> {t("upload.camera")}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl bg-canvas px-4 text-lg font-semibold text-ink ring-1 ring-line transition-colors hover:bg-white hover:ring-ink/30"
            >
              <ImageIcon width={36} height={36} /> {t("upload.choose")}
            </button>
          </div>
        )}
        <p className="mt-3 hidden text-center text-sm text-muted sm:block">{t("upload.drop")}</p>

        <input
          ref={fileRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          data-testid="file-input"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-brand-50 p-3 text-center font-medium text-brand-800">
          {error}
        </p>
      )}

      <section className="mt-10" aria-labelledby="tips-title" data-testid="photo-tips">
        <h2 id="tips-title" className="text-lg font-semibold">
          {t("upload.tipsTitle")}
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {(["upload.tip1", "upload.tip2", "upload.tip3"] as const).map((k, i) => (
            <li key={k} className="flex items-center gap-3 sm:flex-col sm:items-start">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-600 ring-1 ring-line">{tipIcons[i]}</span>
              <span className="text-base">{t(k)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="samples-title">
        <h2 id="samples-title" className="text-lg font-semibold">
          {t("upload.samples")}
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3">
          {SAMPLES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                disabled={busy}
                onClick={() => onSample(s.src)}
                className="group block w-full overflow-hidden rounded-2xl bg-white text-start ring-1 ring-line transition-shadow hover:ring-ink/30 disabled:opacity-50"
                data-testid={`sample-${s.id}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />
                <span className="block px-3 py-2.5 text-sm font-medium">{t(s.labelKey)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-10 flex items-start gap-2 text-sm text-muted" data-testid="privacy-note">
        <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
          <rect x="5" y="10.5" width="14" height="10" rx="2" />
          <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
        </svg>
        {t("upload.privacy")}
      </p>
    </section>
  );
}
