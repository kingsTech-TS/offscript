"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { deleteProduct, setProductFlag } from "@/app/admin/actions";
import { Switch } from "@/components/ui/switch";
import { ConfirmDelete } from "./confirm-delete";

export function ProductSwitch({ slug, flag, on, label }: { slug: string; flag: "featured" | "visible"; on: boolean; label: string }) {
  const [, startTransition] = useTransition();
  const [checked, setChecked] = useOptimistic(on);
  const change = (next: boolean) =>
    startTransition(async () => {
      setChecked(next);
      const { error } = await setProductFlag(slug, flag, next).catch(() => ({ error: "We couldn't save that. Try again." }));
      if (error) toast.error(error);
    });
  return <Switch checked={checked} onCheckedChange={change} aria-label={label} />;
}

export function DeleteProduct({ slug, name }: { slug: string; name: string }) {
  return (
    <ConfirmDelete
      label={`Delete ${name}`}
      title={`Delete ${name}?`}
      description="It leaves the store and its uploaded photos are removed. Past orders keep their details. To take it down for a while, turn off “In store” instead."
      done={`${name} deleted`}
      action={() => deleteProduct(slug)}
    />
  );
}
