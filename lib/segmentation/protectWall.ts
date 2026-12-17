import { ADE, WALL_CLASSES, type SceneMap } from "./scene";

/**
 * Intersect an AI selection with the scene after edge refinement. Never grow
 * the selection. Keep brush and lasso corrections independent of this veto.
 */
export function protectWall(mask: Uint8Array, scene: SceneMap | null, rgba: Uint8Array | Uint8ClampedArray, w: number, h: number) {
  if (!scene) return mask;
  const {width: sw, height: sh, classes} = scene;
  const counts = new Uint32Array(256);
  for (const c of classes) counts[c] = counts[c]! + 1;
  // ADE20K has no separate ceramic class. In kitchens reserve the band
  // around counters in a kitchen, even if classified as wall.
  const kitchen = counts[ADE.cabinet]! > classes.length * .02 &&
    counts[47]! + counts[71]! + counts[133]! > classes.length * .002;
  const splash = new Uint8Array(sw*sh);
  if (kitchen) {
    // Counter, sink, countertop, stove, kitchen island or range hood.
    const fixtures = new Set([45,47,70,71,73,133]);
    const reach = Math.ceil(.08*sw);
    for (let i=0; i<classes.length; i++) {
      if (!fixtures.has(classes[i]!)) continue;
      const x=i%sw, y=Math.floor(i/sw);
      const low = classes[i]===133 ? y : y-Math.ceil(sh*.28);
      const high = classes[i]===133 ? y+Math.ceil(sh*.35) : y;
      for (let j=Math.max(0,x-reach); j<=Math.min(sw-1,x+reach); j++) {
        for (let row=Math.max(0,low); row<=Math.min(sh-1,high); row++)
          splash[row*sw+j]=1;
      }
    }
  }
  const light = new Uint8Array(w*h);
  const hist = new Uint32Array(256);
  let exterior = 0;
  for (let i=0; i<light.length; i++) {
    const l = (rgba[i*4]! + 2*rgba[i*4+1]! + rgba[i*4+2]!) >> 2;
    light[i]=l;
    const c=classes[Math.floor(Math.floor(i/w)*sh/h)*sw+Math.floor((i%w)*sw/w)];
    if (c===ADE.house || c===ADE.building) {
      hist[l]=hist[l]!+1;
      exterior++;
    }
  }
  // Building labels often include the entire window assembly. Only reject
  // deep outliers relative to this facade, never assume walls are white.
  let median=0;
  for (let n=0; median<255; median++) {
    n+=hist[median]!;
    if (n>=exterior/2) break;
  }
  const radius=Math.max(1, Math.round(Math.min(w,h)/240));
  for (let y=0; y<h; y++) {
    const sy=(y+.5)*sh/h-.5;
    const cy=Math.round(sy);
    for (let x=0; x<w; x++) {
      const i=y*w+x;
      if (!mask[i]) continue;
      const sx=(x+.5)*sw/w-.5;
      const cx=Math.round(sx);
      const c=classes[cy*sw+cx]!;
      if (!WALL_CLASSES.has(c) ||
          ((c===ADE.house || c===ADE.building) && light[i]! < median-36) ||
          splash[cy*sw+cx]) {
        mask[i]=0;
        continue;
      }
      // Subpixel fade on the wall side of a class boundary.
      let alpha=1;
      const dx=sx-cx, dy=sy-cy;
      if (cx+Math.sign(dx)>=0 && cx+Math.sign(dx)<sw && !WALL_CLASSES.has(classes[cy*sw+cx+Math.sign(dx)]!))
        alpha=Math.min(alpha,1-2*Math.abs(dx));
      if (cy+Math.sign(dy)>=0 && cy+Math.sign(dy)<sh && !WALL_CLASSES.has(classes[(cy+Math.sign(dy))*sw+cx]!))
        alpha=Math.min(alpha,1-2*Math.abs(dy));
      // Fine, high-contrast details missed by the coarse labels (picture
      // frames, window bars, handles). Leave smooth lighting gradients alone.
      if (x>=radius && y>=radius && x+radius<w && y+radius<h) {
        const v=light[i]!;
        const edge=Math.max(Math.abs(light[i-radius]!+light[i+radius]!-2*v),
          Math.abs(light[i-radius*w]!+light[i+radius*w]!-2*v));
        alpha=Math.min(alpha,Math.max(0,(52-edge)/28));
      }
      mask[i]=Math.round(mask[i]!*alpha);
    }
  }
  return mask;
}
