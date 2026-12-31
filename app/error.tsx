"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage() {
  return (
    <main className="grid min-h-svh place-items-center p-6 text-center">
      <div>
        <h1 className="type-wide text-4xl">That didn&rsquo;t load</h1>
        <p className="mt-3 text-muted-foreground">Something went wrong on our side. Your cart is safe.</p>
        <Button size="lg" className="mt-6 rounded-full" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    </main>
  );
}
