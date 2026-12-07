// Where the illustration actually sits inside each 3:2 type-art file
// (img.vegaskiddos.com/type/<id>/…, measured on the 640×427 render).
// Several templates are a round vignette on a flat cream canvas, so plain
// object-fit: cover in the 120px card band left flat bands at both sides.
// The card thumb zooms each file so its art spans the full card width.
// Re-measure if ART_TEMPLATES_VERSION changes (bbox of non-background pixels).
const ART_W = 640;
const ART_H = 427;
const MAX_ZOOM = 2;

// [x0, x1, y0, y1]; types whose art already reaches both edges are omitted.
const BOX: Record<string, [number, number, number, number]> = {
  animals: [163, 594, 46, 395],
  art: [158, 586, 76, 387],
  baby: [41, 583, 40, 391],
  boardgame: [24, 611, 51, 426],
  dino: [132, 465, 34, 396],
  festival: [110, 517, 34, 401],
  food: [108, 522, 34, 392],
  gaming: [0, 606, 37, 392],
  market: [34, 602, 72, 390],
  music: [68, 581, 47, 385],
  nature: [158, 607, 47, 410],
  scavenger: [42, 584, 54, 388],
  stem: [27, 602, 33, 426],
  storytime: [103, 491, 21, 410],
  swim: [72, 590, 68, 407],
  theater: [44, 569, 42, 386],
  yoga: [59, 573, 52, 381],
  // 2026-10 seasonal/theme templates.
  halloween: [98, 530, 49, 407],
  harvest: [63, 578, 39, 409],
  holiday: [103, 532, 30, 408],
  muertos: [111, 525, 47, 407],
  renaissance: [125, 506, 36, 394],
  run: [60, 559, 29, 405],
};

// Art-pool variants (type/<id>/<n>/<w>.webp, see lib/eventArt.ts), measured the
// same way. Keys are "<type>/<variant>"; hanukkah/0 is its base file.
const VARIANT_BOX: Record<string, [number, number, number, number]> = {
  "art/1": [21, 614, 1, 413],
  "art/2": [9, 631, 119, 426],
  "art/3": [88, 551, 10, 426],
  "celebration/1": [66, 588, 0, 423],
  "celebration/2": [44, 591, 8, 386],
  "celebration/3": [50, 588, 14, 426],
  "celebration/4": [8, 632, 3, 426],
  "food/1": [19, 628, 21, 426],
  "food/2": [33, 639, 0, 404],
  "hanukkah/0": [42, 622, 21, 411],
  "hanukkah/1": [0, 639, 0, 426],
  "hanukkah/2": [81, 526, 4, 426],
  "hanukkah/3": [55, 581, 13, 426],
  "hanukkah/4": [0, 639, 0, 417],
  "hanukkah/5": [32, 609, 0, 418],
  "holiday/1": [30, 609, 0, 415],
  "holiday/2": [41, 575, 26, 426],
  "holiday/3": [0, 639, 11, 426],
  "holiday/4": [7, 639, 0, 425],
  "holiday/5": [25, 623, 15, 370],
  "music/1": [61, 561, 8, 426],
  "music/2": [56, 582, 52, 384],
  "stem/1": [7, 633, 41, 415],
  "stem/2": [43, 604, 0, 414],
  "storytime/1": [58, 538, 33, 394],
  "storytime/2": [39, 595, 0, 416],
  "storytime/3": [87, 560, 29, 385],
  "theater/1": [67, 558, 0, 426],
  "theater/2": [60, 577, 17, 404],
};

export function artTypeFromSrc(src: string): string | undefined {
  return /\/type\/([a-z0-9-]+)\//.exec(src)?.[1];
}

function artBoxFor(src: string): [number, number, number, number] | undefined {
  const m = /\/type\/([a-z0-9-]+)\/(?:(\d+)\/)?\d+\.webp/.exec(src);
  if (!m) return undefined;
  return VARIANT_BOX[`${m[1]}/${m[2] || 0}`] ?? (m[2] ? undefined : BOX[m[1]]);
}

export type ArtFrame = { zoom: number; cx: number; cy: number };

/** Zoom factor (relative to the card width) and art centre (0–1) for a type. */
export function artFrame(src: string): ArtFrame {
  const box = artBoxFor(src);
  if (!box) return { zoom: 1, cx: 0.5, cy: 0.5 };
  const [x0, x1, y0, y1] = box;
  const zoom = Math.min(MAX_ZOOM, ART_W / (x1 - x0 + 1));
  if (zoom < 1.03) return { zoom: 1, cx: 0.5, cy: 0.5 };
  // Keep the zoomed file covering the frame horizontally.
  const half = 0.5 / zoom;
  const cx = Math.min(1 - half, Math.max(half, (x0 + x1) / 2 / ART_W));
  return { zoom: +zoom.toFixed(3), cx: +cx.toFixed(3), cy: +((y0 + y1) / 2 / ART_H).toFixed(3) };
}
