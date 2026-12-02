"use client";

// In-browser photo processing. Nothing here talks to our server.
import type { FaceDetector, ImageSegmenter } from "@mediapipe/tasks-vision";

const WASM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm";
const FACE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
const SEGMENT_MODEL =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite";

const MAX_WORK_SIDE = 1600;

let detectorPromise: Promise<FaceDetector> | null = null;
let segmenterPromise: Promise<ImageSegmenter> | null = null;

async function fileset() {
  const { FilesetResolver } = await import("@mediapipe/tasks-vision");
  return FilesetResolver.forVisionTasks(WASM_BASE);
}

function getDetector() {
  if (!detectorPromise) {
    detectorPromise = (async () => {
      const { FaceDetector } = await import("@mediapipe/tasks-vision");
      return FaceDetector.createFromOptions(await fileset(), {
        baseOptions: { modelAssetPath: FACE_MODEL, delegate: "CPU" },
        runningMode: "IMAGE",
        minDetectionConfidence: 0.5,
      });
    })();
    detectorPromise.catch(() => (detectorPromise = null));
  }
  return detectorPromise;
}

function getSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const { ImageSegmenter } = await import("@mediapipe/tasks-vision");
      return ImageSegmenter.createFromOptions(await fileset(), {
        baseOptions: { modelAssetPath: SEGMENT_MODEL, delegate: "CPU" },
        runningMode: "IMAGE",
        outputConfidenceMasks: true,
        outputCategoryMask: false,
      });
    })();
    segmenterPromise.catch(() => (segmenterPromise = null));
  }
  return segmenterPromise;
}

export type Face = { x: number; y: number; w: number; h: number };

export type LoadedPhoto = {
  canvas: HTMLCanvasElement; // working copy, orientation fixed, max 1600px
  face: Face | null;
  cutout: HTMLCanvasElement | null; // person with transparent background (lazy)
};

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function ctx2d(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Your browser could not open a drawing canvas.");
  return ctx;
}

/** Load a photo file, fix its orientation and shrink it for fast processing. */
export async function loadPhoto(file: File): Promise<LoadedPhoto> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (JPG or PNG).");
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_WORK_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = makeCanvas(bitmap.width * scale, bitmap.height * scale);
  ctx2d(canvas).drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let face: Face | null = null;
  try {
    const detector = await getDetector();
    const result = detector.detect(canvas);
    const boxes = result.detections
      .map((d) => d.boundingBox)
      .filter((b): b is NonNullable<typeof b> => Boolean(b))
      .sort((a, b) => b.width * b.height - a.width * a.height);
    if (boxes[0]) face = { x: boxes[0].originX, y: boxes[0].originY, w: boxes[0].width, h: boxes[0].height };
  } catch {
    face = null; // fall back to a centred crop
  }
  return { canvas, face, cutout: null };
}

/** Load an image from a data URL (used for AI-edited photos). */
export async function loadPhotoFromUrl(dataUrl: string): Promise<LoadedPhoto> {
  const blob = await (await fetch(dataUrl)).blob();
  return loadPhoto(new File([blob], "edited.jpg", { type: blob.type || "image/png" }));
}

/** Separate the person from the background (soft edges kept). */
export async function ensureCutout(photo: LoadedPhoto): Promise<HTMLCanvasElement> {
  if (photo.cutout) return photo.cutout;
  const segmenter = await getSegmenter();
  const result = segmenter.segment(photo.canvas);
  const masks = result.confidenceMasks ?? [];
  if (!masks.length) throw new Error("Background removal is unavailable in this browser.");
  // selfie_segmenter returns one mask; multi-class models return [background, person, ...].
  const mask = masks.length > 1 ? masks[1] : masks[0];
  const data = mask.getAsFloat32Array();
  const mw = mask.width;
  const mh = mask.height;

  // Make sure the mask means "person": sample at the face (or image centre).
  const fx = photo.face ? photo.face.x + photo.face.w / 2 : photo.canvas.width / 2;
  const fy = photo.face ? photo.face.y + photo.face.h / 2 : photo.canvas.height / 2;
  const sample = data[Math.floor((fy / photo.canvas.height) * mh) * mw + Math.floor((fx / photo.canvas.width) * mw)];
  const invert = sample < 0.5;

  const { width: w, height: h } = photo.canvas;
  const out = makeCanvas(w, h);
  const octx = ctx2d(out);
  octx.drawImage(photo.canvas, 0, 0);
  const img = octx.getImageData(0, 0, w, h);
  // Bilinear sampling of the (low-resolution) mask gives smooth edges.
  const sampleMask = (fx: number, fy: number) => {
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(mw - 1, x0 + 1);
    const y1 = Math.min(mh - 1, y0 + 1);
    const tx = fx - x0;
    const ty = fy - y0;
    const top = data[y0 * mw + x0] * (1 - tx) + data[y0 * mw + x1] * tx;
    const bottom = data[y1 * mw + x0] * (1 - tx) + data[y1 * mw + x1] * tx;
    return top * (1 - ty) + bottom * ty;
  };
  // Pass 1: alpha for every pixel, and the average colour of the old background.
  const alpha = new Float32Array(w * h);
  const edge = new Uint8Array(w * h); // pixels in the soft transition of the low-res mask
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let bgN = 0;
  for (let y = 0; y < h; y++) {
    const my = Math.min(mh - 1, Math.max(0, ((y + 0.5) / h) * mh - 0.5));
    for (let x = 0; x < w; x++) {
      const mx = Math.min(mw - 1, Math.max(0, ((x + 0.5) / w) * mw - 0.5));
      let a = sampleMask(mx, my);
      if (invert) a = 1 - a;
      const i = y * w + x;
      if (a > 0.03 && a < 0.997) edge[i] = 1;
      // Tighten the edge so the new background doesn't look hazy.
      a = Math.min(1, Math.max(0, (a - 0.35) / 0.45));
      alpha[i] = a;
      if (a < 0.02) {
        bgR += img.data[i * 4];
        bgG += img.data[i * 4 + 1];
        bgB += img.data[i * 4 + 2];
        bgN++;
      }
    }
  }
  let plainBackground = false;
  if (bgN) {
    bgR /= bgN;
    bgG /= bgN;
    bgB /= bgN;
    // How even is the old background? Only colour-key the edges when it is plain.
    let varSum = 0;
    let n = 0;
    for (let i = 0; i < w * h; i += 7) {
      if (alpha[i] < 0.02) {
        const o = i * 4;
        varSum += (img.data[o] - bgR) ** 2 + (img.data[o + 1] - bgG) ** 2 + (img.data[o + 2] - bgB) ** 2;
        n++;
      }
    }
    plainBackground = n > 0 && Math.sqrt(varSum / n) < 45;
  }
  // Refine the edge band: pixels that look like the old background become transparent.
  if (plainBackground) {
    for (let i = 0; i < w * h; i++) {
      if (!edge[i] || alpha[i] === 0) continue;
      const o = i * 4;
      const d = Math.sqrt(
        (img.data[o] - bgR) ** 2 + (img.data[o + 1] - bgG) ** 2 + (img.data[o + 2] - bgB) ** 2,
      );
      const keyed = Math.min(1, Math.max(0, (d - 30) / 70));
      if (keyed < alpha[i]) alpha[i] = keyed;
    }
  }
  // Smooth the alpha with a small box blur so the edge isn't stair-stepped.
  {
    const r = Math.max(1, Math.round(Math.max(w, h) / 900));
    const tmp = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0;
        let n = 0;
        for (let k = -r; k <= r; k++) {
          const xx = x + k;
          if (xx >= 0 && xx < w) {
            sum += alpha[y * w + xx];
            n++;
          }
        }
        tmp[y * w + x] = sum / n;
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0;
        let n = 0;
        for (let k = -r; k <= r; k++) {
          const yy = y + k;
          if (yy >= 0 && yy < h) {
            sum += tmp[yy * w + x];
            n++;
          }
        }
        alpha[y * w + x] = sum / n;
      }
    }
  }
  // Pass 2: remove the old background's colour from soft edge pixels
  // (pixel = a*person + (1-a)*background), so no coloured halo remains.
  for (let i = 0; i < w * h; i++) {
    const a = alpha[i];
    const o = i * 4;
    if (bgN && a > 0.05 && a < 0.98) {
      img.data[o] = Math.min(255, Math.max(0, (img.data[o] - (1 - a) * bgR) / a));
      img.data[o + 1] = Math.min(255, Math.max(0, (img.data[o + 1] - (1 - a) * bgG) / a));
      img.data[o + 2] = Math.min(255, Math.max(0, (img.data[o + 2] - (1 - a) * bgB) / a));
    }
    img.data[o + 3] = Math.round(a * 255);
  }
  octx.putImageData(img, 0, 0);
  result.close();
  photo.cutout = out;
  return out;
}

export type Adjust = { zoom: number; offsetX: number; offsetY: number }; // zoom 0.6–1.8, offsets −0.5–0.5

/** Work out the crop rectangle (in working-canvas pixels) for a target aspect ratio. */
export function cropRect(photo: LoadedPhoto, aspect: number, adj: Adjust) {
  const { width: W, height: H } = photo.canvas;
  let cw: number;
  let ch: number;
  let cx: number;
  let cy: number;
  if (photo.face) {
    // The detector box covers eyebrows to chin. Passport photos show the whole
    // head and the top of the shoulders, so the box is ~38% of the height and
    // sits slightly above the middle, leaving room above the hair or headscarf.
    ch = (photo.face.h / 0.38) / adj.zoom;
    cw = ch * aspect;
    cx = photo.face.x + photo.face.w / 2;
    cy = photo.face.y + photo.face.h * 0.62;
  } else {
    ch = Math.min(H, W / aspect) / adj.zoom;
    cw = ch * aspect;
    cx = W / 2;
    cy = H / 2;
  }
  cx += adj.offsetX * cw;
  cy += adj.offsetY * ch;
  return { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch };
}

export type RenderOptions = {
  width: number;
  height: number;
  background: string | null; // hex colour, or null to keep the original background
  adjust: Adjust;
};

/** Draw the final passport photo at exact output size. */
export async function renderPhoto(photo: LoadedPhoto, opts: RenderOptions) {
  const out = makeCanvas(opts.width, opts.height);
  const ctx = ctx2d(out);
  const r = cropRect(photo, opts.width / opts.height, opts.adjust);
  ctx.imageSmoothingQuality = "high";
  if (opts.background) {
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, out.width, out.height);
    const cut = await ensureCutout(photo);
    ctx.drawImage(cut, r.x, r.y, r.w, r.h, 0, 0, out.width, out.height);
  } else {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(photo.canvas, r.x, r.y, r.w, r.h, 0, 0, out.width, out.height);
  }
  return out;
}

export type OutputFormat = "jpg" | "jpeg" | "png" | "webp";

export const OUTPUT_FORMATS: { id: OutputFormat; label: string; note: string }[] = [
  { id: "jpg", label: "JPG", note: "Most portals" },
  { id: "jpeg", label: "JPEG", note: "Same as JPG, .jpeg name" },
  { id: "png", label: "PNG", note: "Sharper, bigger file" },
  { id: "webp", label: "WEBP", note: "Smallest file" },
];

const MIME: Record<OutputFormat, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function toBlob(c: HTMLCanvasElement, quality: number, format: OutputFormat = "jpg") {
  return new Promise<Blob>((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create the image."))), MIME[format], quality),
  );
}

function shrink(current: HTMLCanvasElement, factor: number) {
  const smaller = makeCanvas(current.width * factor, current.height * factor);
  const sctx = ctx2d(smaller);
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(current, 0, 0, smaller.width, smaller.height);
  return smaller;
}

/**
 * Encode at the best quality that fits under maxKB. JPG/WEBP lower the quality
 * first; PNG is lossless, so it can only get smaller by shrinking the image.
 */
export async function encodeToKB(canvas: HTMLCanvasElement, maxKB: number, format: OutputFormat = "jpg") {
  const limit = maxKB * 1024;
  let current = canvas;
  const lossy = format !== "png";
  for (let attempt = 0; attempt < 12; attempt++) {
    const top = await toBlob(current, 0.95, format);
    if (top.size <= limit) return { blob: top, width: current.width, height: current.height, resized: attempt > 0 };
    if (lossy) {
      let lo = 0.35;
      let hi = 0.95;
      let best: Blob | null = null;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        const b = await toBlob(current, mid, format);
        if (b.size <= limit) {
          best = b;
          lo = mid;
        } else {
          hi = mid;
        }
      }
      if (best) return { blob: best, width: current.width, height: current.height, resized: attempt > 0 };
    }
    current = shrink(current, lossy ? 0.85 : 0.8);
  }
  const blob = await toBlob(current, 0.35, format);
  return { blob, width: current.width, height: current.height, resized: true };
}

/** The file extension that matches the blob that was actually produced. */
export function extensionFor(format: OutputFormat, blob: Blob) {
  // Some browsers can't write WEBP and silently return PNG.
  if (format === "webp" && blob.type !== "image/webp") return "png";
  return format;
}

/** Diagonal "PREVIEW" watermark for unpaid previews. */
export function watermark(source: HTMLCanvasElement) {
  const c = makeCanvas(source.width, source.height);
  const ctx = ctx2d(c);
  ctx.drawImage(source, 0, 0);
  ctx.save();
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate(-Math.PI / 6);
  ctx.font = `800 ${Math.round(c.width / 7)}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = Math.max(1, c.width / 160);
  for (let i = -2; i <= 2; i++) {
    ctx.strokeText("PhotoFit PREVIEW", 0, i * c.height * 0.22);
    ctx.fillText("PhotoFit PREVIEW", 0, i * c.height * 0.22);
  }
  ctx.restore();
  return c;
}

/** 4×6 inch sheet at 300 dpi with eight 35×45 mm photos and light cut guides. */
export function printSheet(photo: HTMLCanvasElement) {
  const dpi = 300;
  const sheet = makeCanvas(6 * dpi, 4 * dpi); // landscape 6×4 in
  const ctx = ctx2d(sheet);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  const pw = Math.round((35 / 25.4) * dpi);
  const ph = Math.round((45 / 25.4) * dpi);
  const cols = 4;
  const rows = 2;
  const gapX = (sheet.width - cols * pw) / (cols + 1);
  const gapY = (sheet.height - rows * ph) / (rows + 1);
  ctx.imageSmoothingQuality = "high";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = gapX + c * (pw + gapX);
      const y = gapY + r * (ph + gapY);
      ctx.drawImage(photo, x, y, pw, ph);
      ctx.strokeStyle = "#D0D0D0";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 1, y - 1, pw + 2, ph + 2);
    }
  }
  return sheet;
}

/** Clean a photo of a signature on paper: white background, dark ink, cropped. */
export async function cleanSignature(
  file: File,
  opts: { threshold: number; width: number; height: number; ink: string },
) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_WORK_SIDE / Math.max(bitmap.width, bitmap.height));
  const src = makeCanvas(bitmap.width * scale, bitmap.height * scale);
  const sctx = ctx2d(src);
  sctx.drawImage(bitmap, 0, 0, src.width, src.height);
  bitmap.close();
  const img = sctx.getImageData(0, 0, src.width, src.height);
  const d = img.data;
  const ink = hexToRgb(opts.ink);
  let minX = src.width;
  let minY = src.height;
  let maxX = 0;
  let maxY = 0;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const isInk = lum < opts.threshold;
    if (isInk) {
      d[i] = ink.r;
      d[i + 1] = ink.g;
      d[i + 2] = ink.b;
      const p = i / 4;
      const x = p % src.width;
      const y = Math.floor(p / src.width);
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    } else {
      d[i] = d[i + 1] = d[i + 2] = 255;
    }
    d[i + 3] = 255;
  }
  sctx.putImageData(img, 0, 0);
  if (maxX <= minX || maxY <= minY) throw new Error("No signature found. Try a darker pen or adjust the slider.");
  const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.06);
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(src.width, maxX + pad);
  maxY = Math.min(src.height, maxY + pad);
  const bw = maxX - minX;
  const bh = maxY - minY;
  const out = makeCanvas(opts.width, opts.height);
  const octx = ctx2d(out);
  octx.fillStyle = "#FFFFFF";
  octx.fillRect(0, 0, out.width, out.height);
  const fit = Math.min(out.width / bw, out.height / bh);
  const dw = bw * fit;
  const dh = bh * fit;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(src, minX, minY, bw, bh, (out.width - dw) / 2, (out.height - dh) / 2, dw, dh);
  return out;
}

function hexToRgb(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
