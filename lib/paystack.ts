import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is missing. Add your Paystack secret key to .env.local.");
  return key;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`https://api.paystack.co${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${secretKey()}`, "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const body = (await response.json().catch(() => null)) as { status?: boolean; message?: string; data?: T } | null;
  if (!response.ok || !body?.status || !body.data) {
    throw new Error(`Paystack ${path.split("/").slice(0, 3).join("/")} failed (${response.status}): ${body?.message ?? "no message"}`);
  }
  return body.data;
}

export const initializeTransaction = (input: {
  email: string;
  /** In the smallest unit of the currency, for example cents. */
  amount: number;
  currency: string;
  reference: string;
  callback_url: string;
  metadata: Record<string, unknown>;
}) =>
  request<{ authorization_url: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const verifyTransaction = (reference: string) =>
  request<{ status: string; reference: string; amount: number; currency: string }>(
    `/transaction/verify/${encodeURIComponent(reference)}`,
  );

/** Paystack signs the raw request body with the secret key. */
export function isPaystackSignature(rawBody: string, signature: string | null) {
  if (!signature) return false;
  const expected = Buffer.from(createHmac("sha512", secretKey()).update(rawBody).digest("hex"));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
