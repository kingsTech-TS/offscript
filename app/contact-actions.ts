"use server";

import { headers } from "next/headers";
import { storeMessage } from "@/lib/messages";

export async function sendMessage(data: FormData): Promise<{ error?: string }> {
  if (data.get("company")) return {};
  const email = String(data.get("email") ?? "").trim();
  const message = String(data.get("message") ?? "").trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!message) return { error: "Write a message first." };
  if (message.length > 4000) return { error: "Keep your message under 4,000 characters." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const stored = await storeMessage({ email, message, ip });
  return stored ? {} : { error: "You've sent a few messages already. Try again in ten minutes." };
}
