"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n/client";
import { BrandLogo } from "./SiteHeader";

/** Quiet footer: the logo, what this is, and the shop's QR poster. Hidden in the editor and in print. */
export function SiteFooter() {
  const { t, locale, formatNumber } = useI18n();
  const pathname = usePathname();
  if (pathname.endsWith("/editor")) return null;
  return (
    <footer className="mt-16 bg-white print:hidden">
      <div className="swash-rule rounded-none" aria-hidden />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <BrandLogo className="h-12 w-auto" />
          <p className="max-w-[28ch] text-sm text-muted">{t("footer.tagline")}</p>
        </div>
        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <Link href={`/${locale}/editor`} className="font-medium text-ink underline-offset-4 hover:underline">
            {t("nav.start")}
          </Link>
          <Link href={`/${locale}/qr`} className="text-muted underline-offset-4 hover:text-ink hover:underline" data-testid="qr-link">
            {t("footer.qr")}
          </Link>
          <span className="text-muted">{t("footer.rights", { year: formatNumber(new Date().getFullYear(), { useGrouping: false }) })}</span>
        </nav>
      </div>
    </footer>
  );
}
