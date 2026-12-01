"use client";

// On-device requirement checks for a finished passport photo.
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import type { Rules } from "@/lib/presets";

const WASM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm";
const LANDMARK_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

let landmarkerPromise: Promise<FaceLandmarker> | null = null;

function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
      return FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(WASM_BASE), {
        baseOptions: { modelAssetPath: LANDMARK_MODEL, delegate: "CPU" },
        runningMode: "IMAGE",
        numFaces: 3,
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
      });
    })();
    landmarkerPromise.catch(() => (landmarkerPromise = null));
  }
  return landmarkerPromise;
}

export type CheckStatus = "pass" | "warn" | "fail";
export type Check = { id: string; label: string; status: CheckStatus; detail: string };

export type CheckInput = {
  canvas: HTMLCanvasElement; // final photo before JPEG encoding
  rules: Rules;
  backgroundHex: string | null; // required colour, or null when keeping the original background
  kb: number | null;
  maxKB: number;
  width: number;
  height: number;
  targetWidth: number;
  targetHeight: number;
};

const deg = (r: number) => (r * 180) / Math.PI;

function luminanceStats(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const W = Math.max(1, Math.round(w));
  const H = Math.max(1, Math.round(h));
  const d = ctx.getImageData(Math.round(x), Math.round(y), W, H).data;
  let sum = 0;
  let sum2 = 0;
  let r = 0;
  let g = 0;
  let b = 0;
  const n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) {
    const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    sum += l;
    sum2 += l * l;
    r += d[i];
    g += d[i + 1];
    b += d[i + 2];
  }
  const mean = sum / n;
  return { mean, std: Math.sqrt(Math.max(0, sum2 / n - mean * mean)), r: r / n, g: g / n, b: b / n };
}

/** Variance of the Laplacian: a standard, cheap sharpness score. */
function sharpness(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const W = Math.max(3, Math.round(w));
  const H = Math.max(3, Math.round(h));
  const d = ctx.getImageData(Math.round(x), Math.round(y), W, H).data;
  const gray = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) gray[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  let sum = 0;
  let sum2 = 0;
  let n = 0;
  for (let yy = 1; yy < H - 1; yy++) {
    for (let xx = 1; xx < W - 1; xx++) {
      const i = yy * W + xx;
      const lap = gray[i - 1] + gray[i + 1] + gray[i - W] + gray[i + W] - 4 * gray[i];
      sum += lap;
      sum2 += lap * lap;
      n++;
    }
  }
  const mean = sum / n;
  return sum2 / n - mean * mean;
}

function hexToRgb(hex: string) {
  const v = parseInt(hex.replace("#", ""), 16);
  return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
}

export async function runChecks(input: CheckInput): Promise<Check[]> {
  const { canvas, rules } = input;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const W = canvas.width;
  const H = canvas.height;
  const checks: Check[] = [];

  // File checks (always exact).
  const sizeOk = input.width === input.targetWidth && input.height === input.targetHeight;
  checks.push({
    id: "size",
    label: "Correct size",
    status: sizeOk ? "pass" : "warn",
    detail: sizeOk
      ? `${input.width}×${input.height}px`
      : `Shrunk to ${input.width}×${input.height}px to fit the KB limit (asked for ${input.targetWidth}×${input.targetHeight}px)`,
  });
  if (input.kb !== null) {
    checks.push({
      id: "kb",
      label: "File size",
      status: input.kb <= input.maxKB ? "pass" : "fail",
      detail: `${input.kb.toFixed(1)}KB (limit ${input.maxKB}KB), JPG`,
    });
  }

  let landmarker: FaceLandmarker;
  try {
    landmarker = await getLandmarker();
  } catch {
    checks.push({ id: "face", label: "Face checks", status: "warn", detail: "Couldn't load the face checker. Check your connection." });
    return checks;
  }
  const res = landmarker.detect(canvas);
  const faces = res.faceLandmarks;

  if (faces.length !== 1) {
    checks.push({
      id: "face",
      label: "One clear face",
      status: "fail",
      detail: faces.length === 0 ? "No face found. Use a clearer, front-facing photo." : "More than one face. Only you should be in the photo.",
    });
    return checks;
  }
  checks.push({ id: "face", label: "One clear face", status: "pass", detail: "Face detected" });

  const lm = faces[0];
  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;
  for (const p of lm) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  const faceH = maxY - minY;
  const [lo, hi] = rules.faceHeight;
  checks.push({
    id: "face-size",
    label: "Face size",
    status: faceH < lo ? "warn" : faceH > hi ? "warn" : "pass",
    detail:
      faceH < lo
        ? "Your face is small in the frame. Zoom in a little."
        : faceH > hi
          ? "Your face is too close. Zoom out so your full head and shoulders show."
          : `Face fills ${Math.round(faceH * 100)}% of the height`,
  });

  const cx = (minX + maxX) / 2;
  const centred = Math.abs(cx - 0.5) < 0.06;
  const topGap = minY;
  checks.push({
    id: "centre",
    label: "Centred",
    status: centred && topGap > 0.08 ? "pass" : "warn",
    detail: !centred
      ? "Move the photo left or right so your face is in the middle."
      : topGap <= 0.08
        ? "Leave a little space above your head."
        : "Face is centred",
  });

  const m = res.facialTransformationMatrixes[0]?.data;
  if (m && m.length >= 16) {
    const yaw = Math.abs(deg(Math.asin(Math.max(-1, Math.min(1, -m[2])))));
    const pitch = Math.abs(deg(Math.atan2(m[6], m[10])));
    const le = lm[33];
    const re = lm[263];
    const roll = Math.abs(deg(Math.atan2((re.y - le.y) * H, (re.x - le.x) * W)));
    const ok = yaw < 12 && pitch < 15 && roll < 8;
    checks.push({
      id: "pose",
      label: "Looking straight at the camera",
      status: ok ? "pass" : yaw > 25 || roll > 15 ? "fail" : "warn",
      detail: ok
        ? "Head is straight"
        : roll >= 8
          ? "Your head is tilted. Keep it level."
          : "Turn to face the camera directly.",
    });
  }

  const bs = new Map((res.faceBlendshapes[0]?.categories ?? []).map((c) => [c.categoryName, c.score]));
  const blink = Math.max(bs.get("eyeBlinkLeft") ?? 0, bs.get("eyeBlinkRight") ?? 0);
  checks.push({
    id: "eyes",
    label: "Eyes open",
    status: blink > 0.55 ? "fail" : blink > 0.4 ? "warn" : "pass",
    detail: blink > 0.4 ? "Your eyes look closed or half-closed." : "Both eyes open",
  });
  if (rules.neutralExpression) {
    const jaw = bs.get("jawOpen") ?? 0;
    const smile = Math.max(bs.get("mouthSmileLeft") ?? 0, bs.get("mouthSmileRight") ?? 0);
    checks.push({
      id: "expression",
      label: "Neutral expression",
      status: jaw > 0.3 ? "fail" : smile > 0.6 ? "warn" : "pass",
      detail: jaw > 0.3 ? "Close your mouth." : smile > 0.6 ? "Most portals want a neutral face, not a big smile." : "Neutral",
    });
  }

  // Light and sharpness on the face area.
  const fx = minX * W;
  const fy = minY * H;
  const fw = (maxX - minX) * W;
  const fh = faceH * H;
  const face = luminanceStats(ctx, fx, fy, fw, fh);
  const left = luminanceStats(ctx, fx, fy, fw / 2, fh);
  const right = luminanceStats(ctx, fx + fw / 2, fy, fw / 2, fh);
  const uneven = Math.abs(left.mean - right.mean);
  checks.push({
    id: "light",
    label: "Good, even light",
    status: face.mean < 55 || face.mean > 225 ? "fail" : face.mean < 75 || uneven > 40 ? "warn" : "pass",
    detail:
      face.mean < 75
        ? "Your face is too dark. Face a window or brighter light."
        : face.mean > 225
          ? "Too bright: your face is washed out."
          : uneven > 40
            ? "One side of your face is in shadow. Face the light directly."
            : "Well lit",
  });
  const sharp = sharpness(ctx, fx, fy, fw, fh);
  checks.push({
    id: "sharp",
    label: "Sharp, not blurry",
    status: sharp < 25 ? "fail" : sharp < 60 ? "warn" : "pass",
    detail: sharp < 60 ? "The photo looks blurry. Hold the phone steady and wipe the camera lens." : "Sharp",
  });

  // Background: sample the top corners, away from the head.
  if (rules.plainBackground) {
    const bw = W * 0.14;
    const bh = H * 0.12;
    const a = luminanceStats(ctx, 2, 2, bw, bh);
    const b = luminanceStats(ctx, W - bw - 2, 2, bw, bh);
    const std = Math.max(a.std, b.std);
    if (input.backgroundHex) {
      const t = hexToRgb(input.backgroundHex);
      const dist = Math.max(
        Math.hypot(a.r - t.r, a.g - t.g, a.b - t.b),
        Math.hypot(b.r - t.r, b.g - t.g, b.b - t.b),
      );
      checks.push({
        id: "background",
        label: "Plain background",
        status: dist < 40 && std < 18 ? "pass" : "warn",
        detail: dist < 40 && std < 18 ? "Solid, even background" : "Some of the old background shows. Try a photo with a plainer wall.",
      });
    } else {
      const light = Math.min(a.mean, b.mean);
      checks.push({
        id: "background",
        label: "Plain background",
        status: std < 20 && light > 170 ? "pass" : "warn",
        detail:
          std < 20 && light > 170
            ? "Plain, light background"
            : "Your background isn't plain and light. Choose White to replace it.",
      });
    }
  }

  return checks;
}
