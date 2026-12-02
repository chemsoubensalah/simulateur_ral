"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useI18n } from "@/lib/i18n/client";
import { BRAND } from "@/lib/brand";

/** The logo in the visitor's script: Arabic lockup for Arabic, Latin otherwise. */
export function BrandLogo({ className = "h-10 w-auto" }: { className?: string }) {
  const { locale } = useI18n();
  const ar = locale === "ar";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={ar ? "/brand/logo-ar.webp" : "/brand/logo-en.webp"}
      width={ar ? 378 : 362}
      height={192}
      alt={BRAND.name}
      className={className}
      decoding="async"
    />
  );
}

export function SiteHeader() {
  const { t, locale } = useI18n();
  const pathname = usePathname();
  const inEditor = pathname.endsWith("/editor");
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur print:hidden">
      <div className={`mx-auto flex h-14 items-center justify-between gap-3 px-4 ${inEditor ? "max-w-none" : "max-w-6xl"}`}>
        <Link href={`/${locale}`} className="-my-1 shrink-0 rounded-md" aria-label={`${BRAND.name} — ${t("nav.home")}`}>
          <BrandLogo className="h-10 w-auto" />
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {!inEditor && (
            <Link
              href={`/${locale}/editor`}
              className="hidden min-h-10 items-center rounded-full bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 sm:inline-flex"
            >
              {t("nav.start")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
