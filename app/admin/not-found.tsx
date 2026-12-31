import Link from "next/link";
import { PageTitle } from "@/components/admin/parts";
import { Button } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <>
      <title>Not found | OFFSCRIPT dashboard</title>
      <PageTitle>We can&rsquo;t find that</PageTitle>
      <p className="max-w-md text-muted-foreground">It may have been deleted, or the link is wrong.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild className="rounded-full">
          <Link href="/admin/products">Go to products</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full bg-white">
          <Link href="/admin">Go to overview</Link>
        </Button>
      </div>
    </>
  );
}
