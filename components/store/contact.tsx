"use client";

import { useTransition } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sendMessage } from "@/app/contact-actions";
import { Wordmark } from "./wordmark";

const field = "h-12 rounded-xl bg-white px-4";

export function Contact() {
  const [pending, startTransition] = useTransition();

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const { error } = await sendMessage(data).catch(() => ({ error: "We couldn't send that. Try again." }));
      if (error) {
        toast.error(error);
        return;
      }
      form.reset();
      toast.success("Message sent. We'll reply by email.");
    });
  };

  return (
    <footer id="contact" className="frame mt-4 scroll-mt-4 px-5 pt-12 pb-8 lg:mt-5 lg:px-[4.1%] lg:pt-20">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="type-wide text-4xl leading-none lg:text-6xl">Contact us</h2>
          <p className="mt-4 max-w-sm text-muted-foreground">
            Sizing, orders, or a beanie idea you can&rsquo;t shake. Write to us.
          </p>
        </div>
        <form
          className="relative grid gap-4"
          onSubmit={onSubmit}
        >
          <label className="grid gap-1.5 text-sm font-medium">
            Email
            <Input className={field} type="email" name="email" autoComplete="email" required />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Message
            <Textarea className="min-h-32 rounded-xl bg-white px-4 py-3" name="message" maxLength={4000} required />
          </label>
          {/* Hidden from people. Bots that fill every field give themselves away. */}
          <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
          <Button size="lg" disabled={pending} className="w-fit rounded-full px-6">
            {pending ? <LoaderCircle className="animate-spin" /> : <Send />} Send message
          </Button>
        </form>
      </div>
      <Wordmark />
    </footer>
  );
}
