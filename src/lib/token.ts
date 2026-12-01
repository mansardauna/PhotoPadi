import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { PlanId } from "@/lib/plans";

// Signed access tokens issued after a verified payment. They let the AI edit
// endpoint check that a caller has paid without a database.

export type AccessToken = { ref: string; plan: PlanId; exp: number };

function secret() {
  const s = process.env.TOKEN_SECRET;
  if (!s || s.length < 16) throw new Error("TOKEN_SECRET is not configured.");
  return s;
}

const b64url = (buf: Buffer) => buf.toString("base64url");

export function signToken(t: AccessToken) {
  const body = b64url(Buffer.from(JSON.stringify(t)));
  const sig = b64url(createHmac("sha256", secret()).update(body).digest());
  return `${body}.${sig}`;
}

export function verifyToken(token: string): AccessToken | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  let expected: Buffer;
  try {
    expected = createHmac("sha256", secret()).update(body).digest();
  } catch {
    return null;
  }
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const t = JSON.parse(Buffer.from(body, "base64url").toString()) as AccessToken;
    if (typeof t.exp !== "number" || t.exp < Date.now()) return null;
    if (t.plan !== "single" && t.plan !== "daypass") return null;
    return t;
  } catch {
    return null;
  }
}
