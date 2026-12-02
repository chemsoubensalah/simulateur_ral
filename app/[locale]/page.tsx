import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { isLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getColor, type PaintColor } from "@/lib/color/catalog";
import { groupColors, type GroupId } from "@/lib/color/groups";
import { HeroDemo } from "@/components/home/HeroDemo";

const icon = "h-7 w-7 text-brand-600";
const ICONS: Record<string, ReactNode> = {
  walls: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
      <path d="M3 5.5 9 3v18l-6-2.5z" />
      <path d="M9 3h12v18H9" />
      <path d="M13 8h4v4h-4z" />
    </svg>
  ),
  light: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
    </svg>
  ),
  can: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
      <path d="M5 7h14v12.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5z" />
      <path d="M4 7h16M8 7a4 4 0 0 1 8 0" />
      <path d="M8.5 13.5c1.2-1 2.3-1 3.5 0s2.3 1 3.5 0" strokeLinecap="round" />
    </svg>
  ),
  chips: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="4" width="6" height="16" rx="1.5" />
      <path d="m10.5 6.2 4.6-2a1.5 1.5 0 0 1 2 .8l3.3 7.8a1.5 1.5 0 0 1-.8 2l-9.1 3.9" />
      <path d="M3 9h6M3 14h6" />
    </svg>
  ),
};

/** The fan deck every paint shop has on the counter, made of Alsy best sellers. */
const FAN = ["RAL 9010", "RAL 1013", "RAL 1015", "RAL 7044", "RAL 6019", "RAL 5024", "RAL 3015", "RAL 1001", "RAL 7016"];

/** Colour collections shown as the paint strips found on a shop's colour rack. */
const COLLECTIONS: GroupId[] = ["offWhite", "warmBeige", "greige", "calmGrey", "softGreen", "skyBlue", "softPink", "terracotta"];

/** Five colours spread from light to deep, like the chips on one paint strip. */
function strip(id: GroupId): { colors: PaintColor[]; count: number } {
  const all = groupColors(id, "all");
  const n = Math.min(5, all.length);
  const colors = Array.from({ length: n }, (_, i) => all[Math.round(((i + 0.5) / n) * (all.length - 1))]!);
  return { colors, count: all.length };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  const h = m.home;
  const num = new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : locale);
  const steps = [
    [h.how1, h.how1Text],
    [h.how2, h.how2Text],
    [h.how3, h.how3Text],
  ] as const;
  const features = [
    ["walls", h.f1Title, h.f1Text],
    ["light", h.f2Title, h.f2Text],
    ["can", h.f3Title, h.f3Text],
    ["chips", h.f4Title, h.f4Text],
  ] as const;
  const fan = FAN.map((c) => getColor(`ral-classic:${c}`)!).filter(Boolean);
  const startHref = `/${locale}/editor`;

  return (
    <div className="overflow-x-clip">
      {/* Hero: the promise, and the wall changing colour right next to it. */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-8 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-14 lg:pb-24">
        <div className="lg:col-span-5">
          <h1 className="text-balance text-[2rem] font-bold leading-[1.25] text-ink sm:text-5xl sm:leading-[1.2]">{h.headline}</h1>
          <p className="mt-5 max-w-[46ch] text-pretty text-lg leading-relaxed text-muted">{h.sub}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href={startHref}
              className="inline-flex min-h-14 items-center gap-3 rounded-full bg-brand-600 pe-7 ps-5 text-lg font-semibold text-white shadow-[0_10px_24px_-10px_rgba(233,27,35,0.7)] transition-colors hover:bg-brand-700"
              data-testid="home-start"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
                <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.3-2h6l1.3 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
                <circle cx="12" cy="12.5" r="3.5" />
              </svg>
              {h.start}
            </Link>
            <a href="#how" className="text-base font-medium text-ink underline decoration-line decoration-2 underline-offset-8 hover:decoration-ink">
              {h.howLink}
            </a>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ink/80" data-testid="home-trust">
            {[h.trust1, h.trust2, h.trust3].map((x) => (
              <li key={x} className="flex items-center gap-1.5">
                <svg
                  viewBox="0 0 20 20"
                  className="h-5 w-5 text-brand-600"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <circle cx="10" cy="10" r="8" strokeWidth="1.5" opacity=".35" />
                  <path d="m6.5 10.2 2.3 2.3 4.7-4.9" />
                </svg>
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative lg:col-span-7">
          <HeroDemo />
        </div>
      </section>

      {/* How it works: a real sequence, joined by the brand's paint stroke. */}
      <section id="how" aria-labelledby="how-title" className="scroll-mt-20 border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 lg:py-20">
          <h2 id="how-title" className="text-2xl font-bold sm:text-3xl">
            {h.howTitle}
          </h2>
          <ol className="relative mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
            <span className="swash-rule absolute inset-x-[16%] top-6 hidden opacity-80 sm:block" aria-hidden />
            {steps.map(([title, text], i) => (
              <li key={title} className="relative flex gap-4 sm:flex-col sm:items-center sm:text-center">
                <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white ring-8 ring-white">
                  {num.format(i + 1)}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-1 max-w-[30ch] text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Colour collections: the paint strips of the shop's colour rack. */}
      <section aria-labelledby="collections-title" className="mx-auto max-w-6xl py-16 lg:py-24">
        <div className="px-4">
          <h2 id="collections-title" className="text-2xl font-bold sm:text-3xl">
            {h.collectionsTitle}
          </h2>
          <p className="mt-2 max-w-[52ch] text-pretty text-lg text-muted">{h.collectionsText}</p>
        </div>
        <ul
          className="mt-8 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:pb-0"
          data-testid="home-collections"
        >
          {COLLECTIONS.map((id) => {
            const { colors, count } = strip(id);
            return (
              <li key={id} className="w-[42%] shrink-0 snap-start sm:w-auto">
                <Link
                  href={`${startHref}?group=${id}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-line transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(35,31,32,0.45)] focus-visible:-translate-y-1"
                  data-group={id}
                >
                  <span className="flex h-44 flex-col sm:h-52" aria-hidden>
                    {colors.map((c) => (
                      <span
                        key={c.id}
                        className={`flex flex-1 items-end justify-end px-2.5 pb-1 text-[10px] font-semibold tabular-nums ${c.lab.L > 62 ? "text-ink/70" : "text-white/85"}`}
                        style={{ background: c.hex }}
                        dir="ltr"
                      >
                        {c.code}
                      </span>
                    ))}
                  </span>
                  <span className="flex items-center justify-between gap-2 p-3">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">{m.groups[id]}</span>
                      <span className="block text-xs text-muted">{m.color.results.replace("{n}", num.format(count))}</span>
                    </span>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-canvas text-ink transition-colors group-hover:bg-brand-600 group-hover:text-white"
                      title={h.collectionsTry}
                      aria-hidden
                    >
                      <svg
                        viewBox="0 0 20 20"
                        className="h-4 w-4 rtl:-scale-x-100"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M4 10h11M11 6l4 4-4 4" />
                      </svg>
                    </span>
                  </span>
                  <span className="sr-only">{h.collectionsTry}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* What the customer gets. */}
      <section aria-labelledby="why-title" className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-12 lg:py-24">
          <h2 id="why-title" className="text-balance text-2xl font-bold sm:text-3xl lg:col-span-4">
            {h.whyTitle}
          </h2>
          <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
            {features.map(([key, title, text]) => (
              <li key={key} className="flex gap-4">
                <span className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50">{ICONS[key]}</span>
                <div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-1 text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Before buying: ask for a real sample. */}
      <section aria-labelledby="sample-title" className="mx-auto max-w-6xl px-4 pt-16 lg:pt-24">
        <div className="grid items-center gap-10 rounded-[var(--radius-panel)] bg-white px-6 py-12 ring-1 ring-line sm:px-12 lg:grid-cols-2">
          <div className="relative mx-auto h-56 w-64 sm:h-64 sm:w-72" aria-hidden>
            {fan.map((c, i) => (
              <span
                key={c.code}
                className="absolute bottom-4 left-1/2 h-48 w-14 origin-bottom rounded-lg border border-black/10 sm:h-56 sm:w-16"
                style={{
                  background: c.hex,
                  transform: `translateX(-50%) rotate(${(i - (fan.length - 1) / 2) * 9}deg)`,
                }}
              >
                <span className="absolute inset-x-0 bottom-0 rounded-b-lg bg-white/90 py-1 text-center text-[9px] font-semibold text-ink" dir="ltr">
                  {c.code.replace("RAL ", "")}
                </span>
              </span>
            ))}
            <span className="cmyk-ball absolute bottom-1 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full ring-4 ring-white" />
          </div>
          <div>
            <h2 id="sample-title" className="text-2xl font-bold sm:text-3xl">
              {h.sampleTitle}
            </h2>
            <p className="mt-3 max-w-[48ch] text-lg leading-relaxed text-muted">{h.sampleText}</p>
            <Link
              href={startHref}
              className="mt-8 inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-semibold text-white transition-colors hover:bg-ink/85"
            >
              {h.start}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
