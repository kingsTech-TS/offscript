import type { Metadata } from "next";
import { Suspense } from "react";
import { MessageControls } from "@/components/admin/message-controls";
import { Empty, formatDate, Loading, PageTitle, Pager, readPage } from "@/components/admin/parts";
import { listMessages, PAGE_SIZE } from "@/lib/admin";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Messages" };

async function Messages({ searchParams }: Pick<PageProps<"/admin/messages">, "searchParams">) {
  const page = readPage((await searchParams).page);
  const { items, total } = await listMessages(page);
  if (!items.length && page === 1) return <Empty>No messages yet. Anything sent from “Contact us” lands here.</Empty>;
  return (
    <>
      <ul className="max-w-3xl space-y-3">
        {items.map(({ id, email, message, read, createdAt }) => (
          <li key={id} className={cn("rounded-2xl p-5", read ? "bg-card/60" : "bg-card")}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <p className={cn("break-all", !read && "font-bold")}>
                {email}
                {!read && <span className="ml-2 rounded-full bg-lime text-forest px-2 py-0.5 text-xs font-bold">New</span>}
              </p>
              <p className="text-sm text-muted-foreground">{formatDate(createdAt)}</p>
            </div>
            <p className="my-4 break-words whitespace-pre-wrap">{message}</p>
            <MessageControls id={id} email={email} read={read} />
          </li>
        ))}
      </ul>
      <Pager page={page} total={total} size={PAGE_SIZE} href={(to) => `/admin/messages?page=${to}`} />
    </>
  );
}

export default function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <>
      <PageTitle>Messages</PageTitle>
      <Suspense fallback={<Loading />}>
        <Messages searchParams={searchParams} />
      </Suspense>
    </>
  );
}
