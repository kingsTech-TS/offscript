import type { Metadata } from "next";
import Link from "next/link";
import { Lost } from "@/components/store/lost";
import { PageShell } from "@/components/store/page-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageShell className="flex flex-col items-center justify-center text-center">
      <Lost />
      <h1 className="type-wide mt-10 text-3xl leading-none text-balance lg:text-5xl">You&rsquo;ve gone offscript</h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        We like that about you, but there&rsquo;s no page here. The link may be old or mistyped.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="rounded-full px-6">
          <Link href="/#products">Shop beanies</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="rounded-full bg-white px-6">
          <Link href="/">Go to the home page</Link>
        </Button>
      </div>
    </PageShell>
  );
}
