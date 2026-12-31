import { Suspense } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { safeNext } from "@/lib/safe-next";
import { AuthForm } from "./auth-form";
import { PageShell } from "./page-shell";

type Props = {
  mode: "login" | "signup";
  title: string;
  intro: string;
  searchParams: Promise<{ next?: string | string[] }>;
};

async function Form({ mode, searchParams }: Pick<Props, "mode" | "searchParams">) {
  const next = safeNext((await searchParams).next);
  if (await getCurrentUser()) redirect(next);
  return (
    <>
      {next === "/checkout" && (
        <p className="mt-6 rounded-xl bg-lime text-forest px-4 py-3 text-sm font-medium">
          You need an account to check out. Your cart is saved.
        </p>
      )}
      <AuthForm mode={mode} next={next} />
    </>
  );
}

export function AuthPage({ mode, title, intro, searchParams }: Props) {
  return (
    <PageShell className="grid items-center gap-16 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <h1 className="type-wide text-4xl leading-none lg:text-5xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">{intro}</p>
        <Suspense fallback={<div className="mt-8 h-80 animate-pulse rounded-2xl bg-muted" />}>
          <Form mode={mode} searchParams={searchParams} />
        </Suspense>
      </div>
      <div className="relative hidden h-[40rem] overflow-hidden rounded-2xl lg:block">
        <Image
          src={mode === "login" ? "/looks/letter-f.webp" : "/looks/mustard-wave.webp"}
          alt=""
          fill
          sizes="650px"
          className="object-cover"
        />
      </div>
    </PageShell>
  );
}
