/**
 * SAM 3 on fal.ai's GPUs (endpoint fal-ai/sam-3/image, text prompt, one
 * mask per detected instance). Needs FAL_KEY. Server-only module.
 */
import sharp from "sharp";
import { maskSize, SAM3_MIN_SCORE, SAM3_PROMPTS, type Sam3Kind } from "@/lib/segmentation/sam3";

const ENDPOINT = "https://fal.run/fal-ai/sam-3/image";

type FalImage = { url: string; width?: number; height?: number };
export type FalOutput = { masks?: FalImage[]; scores?: number[]; metadata?: { index?: number; score?: number }[] };

/**
 * Pairs each returned mask with its confidence. fal documents the score in
 * metadata[i] (with the mask's index) and, when include_scores is set, in a
 * top-level scores list; prefer the metadata entry that names the mask.
 */
export function falScores(data: FalOutput): { image: FalImage; score: number }[] {
  const masks = data.masks ?? [];
  const byIndex = new Map<number, number>();
  for (const m of data.metadata ?? []) if (typeof m?.index === "number" && typeof m.score === "number") byIndex.set(m.index, m.score);
  return masks.map((image, i) => ({
    image,
    score: byIndex.get(i) ?? data.scores?.[i] ?? (typeof data.metadata?.[i]?.score === "number" ? data.metadata[i]!.score! : 1),
  }));
}

async function maskBytes(img: FalImage): Promise<Buffer> {
  if (img.url.startsWith("data:")) return Buffer.from(img.url.slice(img.url.indexOf(",") + 1), "base64");
  const res = await fetch(img.url);
  if (!res.ok) throw new Error(`mask download ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/** Mask image → 0/255 at the target size (alpha channel if present, else brightness). */
async function toBinary(png: Buffer, w: number, h: number): Promise<Uint8Array> {
  const img = sharp(png);
  const meta = await img.metadata();
  const channel = meta.hasAlpha ? img.extractChannel("alpha") : img.greyscale();
  const raw = await channel.resize(w, h, { fit: "fill" }).raw().toBuffer();
  const out = new Uint8Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = raw[i]! >= 128 ? 255 : 0;
  return out;
}

export async function sam3Fal(key: string, jpeg: Buffer, imgW: number, imgH: number): Promise<{ kind: Sam3Kind; score: number; mask: Uint8Array }[]> {
  const { width, height } = maskSize(imgW, imgH);
  const imageUrl = `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  const results = await Promise.all(
    (Object.keys(SAM3_PROMPTS) as Sam3Kind[]).map(async (kind) => {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: imageUrl,
          prompt: SAM3_PROMPTS[kind],
          apply_mask: false,
          return_multiple_masks: true,
          max_masks: 16,
          include_scores: true,
          output_format: "png",
          sync_mode: true,
        }),
      });
      if (!res.ok) throw new Error(`fal ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = (await res.json()) as FalOutput;
      const out: { kind: Sam3Kind; score: number; mask: Uint8Array }[] = [];
      for (const { image, score } of falScores(data)) {
        if (score < SAM3_MIN_SCORE[kind]) continue;
        out.push({ kind, score, mask: await toBinary(await maskBytes(image), width, height) });
      }
      return out;
    }),
  );
  return results.flat();
}
