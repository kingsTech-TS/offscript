import { cn } from "@/lib/utils";
import { SiteHeader } from "./site-header";

export function PageShell({
  children,
  className,
  active = "",
}: {
  children: React.ReactNode;
  className?: string;
  active?: string;
}) {
  return (
    <div className="p-3 lg:p-5">
      <main className="frame flex min-h-[calc(100svh-1.5rem)] flex-col pb-10 lg:min-h-[calc(100svh-2.5rem)]">
        <SiteHeader active={active} />
        <div className={cn("flex-1 px-5 pt-10 lg:px-[4.1%] lg:pt-14", className)}>{children}</div>
      </main>
    </div>
  );
}
