"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/client";
import { colorName, getColor, type PaintColor } from "@/lib/color/catalog";
import { RecolorRenderer } from "@/lib/recolor/renderer";
import { computeLightness, surfaceStats, type SurfaceStats } from "@/lib/recolor/model";
import { estimateShading } from "@/lib/recolor/shading";

/** Colours from the shop's best sellers, light to deep. */
const DEMO_CODES = ["RAL 9001", "RAL 1015", "RAL 7044", "RAL 6019", "RAL 5024", "RAL 3015", "RAL 7016"];
/** The one automatic moment: the wall turns to this colour shortly after the page opens. */
const FIRST = "RAL 5024";
const W = 1200;
const H = 900;

type Scene = { renderer: RecolorRenderer; stats: SurfaceStats };

/**
 * The home page's live demo: the same recolouring engine as the editor, on an
 * illustrated room. Tapping a paint chip repaints the walls instantly.
 */
export function HeroDemo() {
  const { t, locale } = useI18n();
  const glRef = useRef<HTMLCanvasElement>(null);
  const fadeRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const paints = DEMO_CODES.map((c) => getColor(`ral-classic:${c}`)).filter((p): p is PaintColor => !!p);

  // Load the room, its wall mask, and set up the renderer.
  useEffect(() => {
    let cancelled = false;
    const load = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });
    void (async () => {
      try {
        const [room, walls] = await Promise.all([load("/home/room.jpg"), load("/home/room-walls.png")]);
        if (cancelled || !glRef.current) return;
        const c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        const ctx = c.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(room, 0, 0, W, H);
        const pixels = ctx.getImageData(0, 0, W, H).data;
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(walls, 0, 0, W, H);
        const m = ctx.getImageData(0, 0, W, H).data;
        const mask = new Uint8Array(W * H);
        for (let i = 0; i < mask.length; i++) mask[i] = m[i * 4]!;
        const L = computeLightness(pixels);
        const lightness = new Uint8Array(L.length);
        for (let i = 0; i < L.length; i++) lightness[i] = Math.round(L[i]! * 2.55);
        const stats = surfaceStats(lightness, mask, 1 / 2.55);
        if (!stats) return;
        const renderer = new RecolorRenderer(glRef.current);
        renderer.setImage(room, W, H);
        renderer.setMask("walls", mask);
        renderer.setShading("walls", estimateShading(lightness, mask, W, H));
        sceneRef.current = { renderer, stats };
        renderer.render([]);
        setReady(true);
      } catch {
        /* no WebGL: the plain illustration stays */
      }
    })();
    return () => {
      cancelled = true;
      sceneRef.current?.renderer.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Paint the walls (with a short cross-fade from the previous colour).
  useEffect(() => {
    const scene = sceneRef.current;
    const gl = glRef.current;
    const fade = fadeRef.current;
    if (!scene || !gl || !ready) return;
    if (fade) {
      fade.width = W;
      fade.height = H;
      fade.getContext("2d")?.drawImage(gl, 0, 0);
      fade.style.transition = "none";
      fade.style.opacity = "1";
    }
    const paint = selected ? getColor(`ral-classic:${selected}`) : null;
    scene.renderer.render(
      paint ? [{ id: "walls", target: paint.lab, stats: scene.stats, finish: "matte", brightness: 1, visible: true, cleanup: true }] : [],
    );
    if (fade)
      requestAnimationFrame(() => {
        fade.style.transition = "opacity 480ms ease-out";
        fade.style.opacity = "0";
      });
  }, [selected, ready]);

  // The single orchestrated moment: shortly after the room appears, its walls change colour.
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => setSelected((s) => s ?? FIRST), 900);
    return () => clearTimeout(id);
  }, [ready]);

  const current = selected ? paints.find((p) => p.code === selected) : null;

  return (
    <figure className="flex flex-col gap-4" data-testid="hero-demo">
      <div className="relative overflow-hidden rounded-[var(--radius-panel)] border border-line bg-[#e9e8e6] shadow-[0_32px_64px_-32px_rgba(35,31,32,0.45)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/home/room.jpg" width={W} height={H} alt="" className="block h-auto w-full" />
        <canvas ref={glRef} className="absolute inset-0 h-full w-full" style={{ opacity: ready ? 1 : 0 }} aria-hidden />
        <canvas ref={fadeRef} className="pointer-events-none absolute inset-0 h-full w-full opacity-0" aria-hidden />
        {current && (
          <p
            className="absolute bottom-3 start-3 flex items-center gap-2 rounded-full bg-white/95 py-1.5 pe-3 ps-1.5 text-sm shadow-sm"
            aria-live="polite"
            data-testid="hero-current"
          >
            <span className="h-6 w-6 rounded-full border border-black/10" style={{ background: current.hex }} aria-hidden />
            <span className="font-semibold" dir="ltr">
              {current.code}
            </span>
            <span className="text-muted">{colorName(current, locale)}</span>
          </p>
        )}
      </div>
      <figcaption className="flex flex-col gap-3">
        <div role="radiogroup" aria-label={t("home.demoLabel")} className="flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-3" data-testid="hero-chips">
          <span className="text-sm font-medium text-ink sm:mb-6">{t("home.demoLabel")}</span>
          <div className="grid grid-cols-8 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
            {paints.map((p) => {
              const on = selected === p.code;
              return (
                <button
                  key={p.code}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={`${p.code} ${colorName(p, locale) ?? ""}`}
                  disabled={!ready}
                  onClick={() => setSelected(p.code)}
                  data-code={p.code}
                  className={`flex flex-col items-stretch gap-1 rounded-lg p-1 transition-[transform,box-shadow] sm:w-14 ${on ? "-translate-y-1 bg-white shadow-md ring-2 ring-ink" : "hover:-translate-y-0.5 hover:bg-white"}`}
                >
                  <span className="block h-10 rounded-md border border-black/10 sm:h-14" style={{ background: p.hex }} />
                  <span className="text-center text-[10px] font-medium leading-none text-muted tabular-nums" dir="ltr">
                    {p.code.replace("RAL ", "")}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              role="radio"
              aria-checked={selected === null}
              disabled={!ready}
              onClick={() => setSelected(null)}
              data-testid="hero-original"
              className={`flex flex-col items-stretch gap-1 rounded-lg p-1 transition-[transform,box-shadow] sm:w-14 ${selected === null ? "-translate-y-1 bg-white shadow-md ring-2 ring-ink" : "hover:-translate-y-0.5 hover:bg-white"}`}
            >
              <span
                className="block h-10 rounded-md border border-black/10 sm:h-14"
                style={{ background: "repeating-linear-gradient(45deg,#fff 0 4px,#e2dfda 4px 8px)" }}
                aria-hidden
              />
              <span className="truncate text-center text-[10px] font-medium leading-none text-muted">{t("home.demoOriginal")}</span>
            </button>
          </div>
        </div>
        <p className="text-xs text-muted">{t("home.demoCaption")}</p>
      </figcaption>
    </figure>
  );
}
