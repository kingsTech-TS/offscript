"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const copy = {
  login: { submit: "Log in", ask: "New here?", other: "Create an account", href: "/signup" },
  signup: { submit: "Create account", ask: "Already have an account?", other: "Log in", href: "/login" },
};

const field = "h-12 rounded-xl bg-white px-4";

export function AuthForm({ mode, next }: { mode: keyof typeof copy; next: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const { submit, ask, other, href } = copy[mode];

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email"));
    const password = String(data.get("password"));

    setError("");
    setPending(true);
    try {
      const result =
        mode === "signup"
          ? await authClient.signUp.email({ name: String(data.get("name")).trim(), email, password })
          : await authClient.signIn.email({ email, password });
      if (result.error) {
        setError(
          result.error.status === 429
            ? "Too many attempts. Wait a few seconds and try again."
            : result.error.message || "We couldn't reach your account. Try again in a moment.",
        );
        return;
      }
      form.reset();
      router.replace(next);
      router.refresh();
    } catch {
      setError("We couldn't connect. Check your internet and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" onSubmit={onSubmit} className="mt-8 grid gap-4">
      {mode === "signup" && (
        <label className="grid gap-1.5 text-sm font-medium">
          Name
          <Input className={field} name="name" autoComplete="name" pattern=".*\S.*" maxLength={80} required />
        </label>
      )}
      <label className="grid gap-1.5 text-sm font-medium">
        Email
        <Input className={field} type="email" name="email" autoComplete="email" required />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Password
        <Input
          className={field}
          type="password"
          name="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          minLength={mode === "signup" ? 8 : undefined}
          maxLength={128}
          required
        />
        {mode === "signup" && <span className="font-normal text-muted-foreground">At least 8 characters</span>}
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <Button size="lg" disabled={pending} className="mt-2 h-12 rounded-full">
        {pending && <LoaderCircle className="animate-spin" />} {submit}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {ask}{" "}
        <Link href={`${href}?next=${encodeURIComponent(next)}`} className="font-semibold text-foreground underline underline-offset-4">
          {other}
        </Link>
      </p>
    </form>
  );
}
