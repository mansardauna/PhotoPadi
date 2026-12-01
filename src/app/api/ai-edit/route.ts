import { NextResponse } from "next/server";
import { PLANS } from "@/lib/plans";
import { verifyToken } from "@/lib/token";
import { blockedReason } from "@/lib/ai-guard";

// Prompt-based photo edits with Google's Gemini image model.
// Requires GEMINI_API_KEY and TOKEN_SECRET. Optional: GEMINI_IMAGE_MODEL, AI_DAILY_LIMIT.

export const maxDuration = 60;

const MODEL = process.env.GEMINI_IMAGE_MODEL ?? "gemini-2.5-flash-image";
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT ?? 300);
const MAX_IMAGE_BYTES = 2_500_000;

// Best-effort usage counters for one server instance.
// For production, move these to a database (Supabase/Upstash) so limits hold across instances.
const usage = new Map<string, number>();
let day = new Date().toISOString().slice(0, 10);
let todayCount = 0;

const INSTRUCTIONS = `You are editing an official ID / passport photograph of a real person.
Apply ONLY the user's requested change, and only if it is one of these:
lighting and exposure, removing shadows, colour balance, sharpness, glare on skin,
plain background colour, neatening or changing the colour of clothing or a head covering.
Never change the person's face, facial features, skin tone, age, body shape, hair line,
expression, marks or scars, and never add makeup or accessories. Keep the identity exactly the same.
Keep the same framing and pose. Return one realistic photograph, not an illustration.`;

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "AI editing is not set up yet." }, { status: 503 });
  }

  let body: { token?: unknown; prompt?: unknown; image?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const token = typeof body.token === "string" ? verifyToken(body.token) : null;
  if (!token) {
    return NextResponse.json({ error: "Please pay for a download first to use AI edits." }, { status: 401 });
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (prompt.length < 3 || prompt.length > 300) {
    return NextResponse.json({ error: "Describe your edit in 3 to 300 characters." }, { status: 400 });
  }
  const blocked = blockedReason(prompt);
  if (blocked) {
    return NextResponse.json({ error: blocked }, { status: 422 });
  }

  const image = typeof body.image === "string" ? body.image : "";
  const match = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(image);
  if (!match || match[2].length * 0.75 > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Image missing or too large." }, { status: 400 });
  }

  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    todayCount = 0;
  }
  if (todayCount >= DAILY_LIMIT) {
    return NextResponse.json({ error: "AI edits are very busy today. Please try again tomorrow." }, { status: 429 });
  }
  const used = usage.get(token.ref) ?? 0;
  const quota = PLANS[token.plan].aiEdits;
  if (used >= quota) {
    return NextResponse.json({ error: `You've used all ${quota} AI edits for this payment.` }, { status: 429 });
  }

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: `${INSTRUCTIONS}\n\nUser request: ${prompt}` },
            { inline_data: { mime_type: `image/${match[1]}`, data: match[2] } },
          ],
        },
      ],
      generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
    }),
  });
  if (!res.ok) {
    return NextResponse.json({ error: "The AI couldn't edit this photo right now. Please try again." }, { status: 502 });
  }
  type Part = { text?: string; inlineData?: { mimeType?: string; data?: string }; inline_data?: { mime_type?: string; data?: string } };
  const json = (await res.json()) as { candidates?: { content?: { parts?: Part[] } }[] };
  const parts = json.candidates?.[0]?.content?.parts ?? [];
  const imgPart = parts.find((p) => p.inlineData?.data || p.inline_data?.data);
  const data = imgPart?.inlineData?.data ?? imgPart?.inline_data?.data;
  const mime = imgPart?.inlineData?.mimeType ?? imgPart?.inline_data?.mime_type ?? "image/png";
  if (!data) {
    return NextResponse.json(
      { error: "The AI didn't return a photo for that request. Try describing the edit differently." },
      { status: 502 },
    );
  }

  usage.set(token.ref, used + 1);
  todayCount++;
  return NextResponse.json({ image: `data:${mime};base64,${data}`, remaining: quota - used - 1 });
}
