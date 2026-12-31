import "server-only";
import { createHmac } from "node:crypto";
import type { ObjectId } from "mongodb";
import { getDb } from "./db";

type MessageDoc = { _id: ObjectId; email: string; message: string; read: boolean; createdAt: Date; sender: string };

export const messagesCollection = () => getDb().collection<Omit<MessageDoc, "_id">>("messages");

const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;

/** Returns false when this sender has written too often in the last ten minutes. */
export async function storeMessage(input: { email: string; message: string; ip: string }) {
  // Hashed so visitors' IP addresses aren't kept.
  const sender = createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "").update(input.ip).digest("hex");
  const recent = await messagesCollection().countDocuments({ sender, createdAt: { $gt: new Date(Date.now() - WINDOW) } });
  if (recent >= LIMIT) return false;
  await messagesCollection().insertOne({
    email: input.email, message: input.message, sender, read: false, createdAt: new Date(),
  });
  return true;
}
