"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { saveProduct } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { LOW_STOCK, MAX_FEATURED, MAX_PRICE, MAX_STOCK, type StockedProduct } from "@/lib/products";

const MAX_SIDE = 1600;

/** Shrinks big photos in the browser so uploads stay quick. Keeps transparency. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1_000_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
  return blob ? new File([blob], "upload.webp", { type: blob.type }) : file;
}

function ImageField({ name, label, hint, current, required }: { name: string; label: string; hint: string; current?: string; required?: boolean }) {
  const [preview, setPreview] = useState<string>();
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);
  const source = preview ?? current;
  return (
    <label className="grid content-start gap-1.5 text-sm font-medium">
      {label}
      <span className="relative grid h-56 cursor-pointer place-items-center overflow-hidden rounded-xl border border-input bg-card has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
        {source ? (
          // eslint-disable-next-line @next/next/no-img-element -- local previews can't go through the image optimizer
          <img src={source} alt="" className="absolute inset-0 size-full object-contain p-2" />
        ) : (
          <ImagePlus className="size-8 text-muted-foreground" />
        )}
        <input
          type="file"
          name={name}
          accept="image/jpeg,image/png,image/webp"
          required={required}
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview(file && URL.createObjectURL(file));
          }}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </span>
      <span className="font-normal text-muted-foreground">{hint}</span>
    </label>
  );
}

const field = "h-11 rounded-xl bg-card px-4";

export function ProductForm({ product }: { product?: StockedProduct }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const hasCutout = product && product.image.src !== product.photo;

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    startTransition(async () => {
      try {
        for (const name of ["photo", "cutout"]) {
          const file = data.get(name);
          if (file instanceof File && file.size) data.set(name, await shrink(file));
        }
      } catch {
        setError("We couldn't read that image. Use a JPG, PNG or WebP file.");
        return;
      }
      const result = await saveProduct(product?.slug ?? null, data).catch(() => ({ error: "We couldn't save that. Try again." }));
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success(product ? "Changes saved" : "Beanie added");
      router.push("/admin/products");
    });
  };

  return (
    <form onSubmit={onSubmit} onChange={() => setError("")} className="grid max-w-3xl gap-5">
      <div className="grid gap-5 sm:grid-cols-[1fr_11rem_11rem]">
        <label className="grid gap-1.5 text-sm font-medium">
          Name
          <Input className={field} name="name" defaultValue={product?.name} maxLength={60} required />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Price (₦)
          <Input className={field} name="price" type="number" inputMode="decimal" min="1" max={MAX_PRICE} step="0.01" defaultValue={product?.price} required />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Quantity
          <Input className={field} name="stock" type="number" inputMode="numeric" min="0" max={MAX_STOCK} step="1" placeholder="No limit" aria-describedby="stock-hint" defaultValue={product?.stock ?? ""} />
        </label>
        <input type="hidden" name="stockBefore" value={product?.stock ?? ""} />
      </div>
      <p id="stock-hint" className="-mt-3 text-sm text-muted-foreground">
        Each paid order lowers the quantity. Customers only see it when {LOW_STOCK} or fewer are left. Leave it empty to sell without a limit.
      </p>
      <label className="grid gap-1.5 text-sm font-medium">
        Description
        <Textarea className="min-h-24 rounded-xl bg-card px-4 py-3" name="description" defaultValue={product?.description} maxLength={600} required />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <ImageField name="photo" label="Photo" hint="Someone wearing it works best." current={product?.photo} required={!product} />
        <ImageField
          name="cutout"
          label="Cutout (optional)"
          hint="Just the beanie, on a transparent background. Cards use the photo if you skip this."
          current={hasCutout ? product.image.src : undefined}
        />
      </div>
      <label className="grid gap-1.5 text-sm font-medium">
        What the photo shows
        <Input className={field} name="photoAlt" defaultValue={product?.photoAlt} maxLength={200} required />
        <span className="font-normal text-muted-foreground">Read out to customers who can&rsquo;t see the photo.</span>
      </label>
      <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
        <label className="flex items-center gap-2.5">
          <Switch name="visible" defaultChecked={product?.visible ?? true} /> In store
        </label>
        <label className="flex items-center gap-2.5">
          <Switch name="featured" defaultChecked={product?.featured ?? false} /> Featured on the home page (up to {MAX_FEATURED})
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <Button size="lg" disabled={pending} className="rounded-full px-6">
          {pending && <LoaderCircle className="animate-spin" />} {product ? "Save changes" : "Add beanie"}
        </Button>
        <Button asChild size="lg" variant="ghost" className="rounded-full">
          <Link href="/admin/products">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
