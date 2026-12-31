"use client";

import { useTransition } from "react";
import { MailCheck, MailOpen, Reply } from "lucide-react";
import { toast } from "sonner";
import { deleteMessage, setMessageRead } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { ConfirmDelete } from "./confirm-delete";

export function MessageControls({ id, email, read }: { id: string; email: string; read: boolean }) {
  const [pending, startTransition] = useTransition();
  const mark = (next: boolean) =>
    startTransition(async () => {
      const { error } = await setMessageRead(id, next).catch(() => ({ error: "We couldn't save that. Try again." }));
      if (error) toast.error(error);
    });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm" className="rounded-full">
        <a href={`mailto:${email}?subject=${encodeURIComponent("Your message to OFFSCRIPT")}`} onClick={() => !read && mark(true)}>
          <Reply /> Reply by email
        </a>
      </Button>
      <Button size="sm" variant="outline" disabled={pending} className="rounded-full bg-white" onClick={() => mark(!read)}>
        {read ? <MailOpen /> : <MailCheck />} {read ? "Mark as unread" : "Mark as read"}
      </Button>
      <ConfirmDelete
        label={`Delete message from ${email}`}
        title="Delete this message?"
        description={`The message from ${email} will be gone for good.`}
        done="Message deleted"
        action={() => deleteMessage(id)}
      />
    </div>
  );
}
