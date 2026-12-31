import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getClient, getDb } from "./db";

function createAuth() {
  return betterAuth({
    appName: "OFFSCRIPT",
    database: mongodbAdapter(getDb(), { client: getClient() }),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    user: {
      additionalFields: {
        // input: false means sign-up requests can't set it. Use `bun run make-admin`.
        role: { type: "string", required: false, defaultValue: "customer", input: false },
      },
    },
    // Kept in the database so limits hold across serverless instances.
    rateLimit: { storage: "database" },
  });
}

// Created on first use, for the same reasons as the database client in db.ts.
const store = globalThis as typeof globalThis & { auth?: ReturnType<typeof createAuth> };

export const getAuth = () => (store.auth ??= createAuth());

export type User = { id: string; name: string; email: string; isAdmin: boolean };

/** Reads the session from the database. Call it inside a Suspense boundary. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session) return null;
  const { id, name, email, role } = session.user;
  return { id, name, email, isAdmin: role === "admin" };
});

/** Sends visitors without a session to log in, then back to `returnTo`. */
export async function requireUser(returnTo: string): Promise<User> {
  return (await getCurrentUser()) ?? redirect(`/login?next=${encodeURIComponent(returnTo)}`);
}

/** Every admin read and write goes through this. Other customers get a 404. */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser("/admin");
  return user.isAdmin ? user : notFound();
}
