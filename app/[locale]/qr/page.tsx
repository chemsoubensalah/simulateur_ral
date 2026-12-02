import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { isLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { BRAND, SELLER_WHATSAPP } from "@/lib/brand";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";

/** Where the QR code points: NEXT_PUBLIC_SITE_URL, else this deployment's own address. */
async function siteUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Printable poster for the shop counter: scan → try the colours on your own wall. */
export default async function QrPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  const url = `${await siteUrl()}/${locale}/editor`;
  const svg = await QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#231f20", light: "#ffffff" } });
  const steps = [m.home.how1, m.home.how2, m.home.how3];
  const num = new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : locale);

  const logo = locale === "ar" ? { src: "/brand/logo-ar-print.png", w: 1182, h: 600 } : { src: "/brand/logo-en-print.png", w: 1133, h: 600 };

  return (
    <div className="mx-auto max-w-[21cm] px-4 py-8 print:px-0 print:py-0">
      <article className="relative flex flex-col items-center gap-7 overflow-hidden rounded-[var(--radius-panel)] bg-white px-6 py-10 text-center ring-1 ring-line sm:px-12 print:min-h-[27.7cm] print:justify-between print:rounded-none print:py-[1.2cm] print:ring-0">
        <div className="swash-rule absolute inset-x-0 top-0 rounded-none" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo.src} width={logo.w} height={logo.h} alt={BRAND.name} className="h-24 w-auto sm:h-28" />
        <h1 className="max-w-[16ch] text-balance text-4xl font-bold leading-tight sm:text-5xl">{m.qr.title}</h1>
        <div className="relative">
          <div
            className="w-64 rounded-3xl bg-white p-4 ring-[6px] ring-ink sm:w-72 print:w-[8.5cm]"
            data-testid="qr-code"
            data-url={url}
            role="img"
            aria-label={url}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          <span className="cmyk-ball absolute -bottom-3 start-1/2 h-7 w-7 -translate-x-1/2 rounded-full ring-4 ring-white rtl:translate-x-1/2" aria-hidden />
        </div>
        <p className="flex items-center gap-2 text-xl font-semibold">
          <svg viewBox="0 0 24 24" className="h-7 w-7 text-brand-600" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
            <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
            <path d="M10 18.5h4" strokeLinecap="round" />
          </svg>
          {m.qr.scan}
        </p>
        <ol className="grid w-full gap-3 text-start sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3 rounded-2xl bg-canvas p-3 text-base font-semibold sm:flex-col sm:text-center">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">{num.format(i + 1)}</span>
              {s}
            </li>
          ))}
        </ol>
        <div className="flex flex-col items-center gap-1">
          <p className="text-lg">{m.qr.free}</p>
          {SELLER_WHATSAPP && (
            <p className="text-lg font-semibold" dir="auto">
              {m.qr.whatsapp.replace("{n}", `+${SELLER_WHATSAPP}`)}
            </p>
          )}
          <p className="break-all text-sm text-muted" dir="ltr">
            {url}
          </p>
        </div>
      </article>
      <div className="mt-6 flex justify-center">
        <PrintButton label={m.qr.print} />
      </div>
    </div>
  );
}
