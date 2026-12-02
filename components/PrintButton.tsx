"use client";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      data-testid="print"
      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-8 text-lg font-semibold text-white hover:bg-ink/85 print:hidden"
    >
      {label}
    </button>
  );
}
