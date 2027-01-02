"use server";

import { refresh, updateTag } from "next/cache";
import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth";
import { ensureSeeded, PRODUCTS_TAG, productsCollection } from "@/lib/catalog";
import { deleteImages, ImageError, uploadImage } from "@/lib/cloudinary.mjs";
import { messagesCollection } from "@/lib/messages";
import { formatPrice, MAX_FEATURED, MAX_PRICE, MAX_STOCK } from "@/lib/products";

type Result = { error?: string };

/** A leftover file on Cloudinary shouldn't make a finished save or delete look failed. */
const cleanUp = (sources: string[]) => deleteImages(sources).catch(console.error);

const text = (data: FormData, name: string) => String(data.get(name) ?? "").trim();
const upload = (data: FormData, name: string) => {
  const file = data.get(name);
  return file instanceof File && file.size > 0 ? file : null;
};

const featuredFull = async (except: string) =>
  (await productsCollection().countDocuments({ featured: true, _id: { $ne: except } })) >= MAX_FEATURED;
const FEATURED_FULL = `${MAX_FEATURED} beanies are already featured. Turn one off first.`;

async function freeSlug(name: string) {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "beanie";
  let slug = base;
  for (let n = 2; await productsCollection().findOne({ _id: slug }); n++) slug = `${base}-${n}`;
  return slug;
}

/** Creates a product, or updates `slug` when it's given. */
export async function saveProduct(slug: string | null, data: FormData): Promise<Result> {
  await requireAdmin();

  const name = text(data, "name");
  const description = text(data, "description");
  const photoAlt = text(data, "photoAlt");
  const price = Number(text(data, "price"));
  const stockText = text(data, "stock");
  const stock = stockText ? Number(stockText) : null;
  const featured = data.get("featured") === "on";
  const visible = data.get("visible") === "on";
  if (!name || name.length > 60) return { error: "Enter a name of up to 60 characters." };
  if (!description || description.length > 600) return { error: "Enter a description of up to 600 characters." };
  if (!photoAlt || photoAlt.length > 200) return { error: "Describe the photo in up to 200 characters." };
  if (!(price >= 1 && price <= MAX_PRICE) || Math.abs(price * 100 - Math.round(price * 100)) > 1e-6) {
    return { error: `Enter a price from ${formatPrice(1)} to ${formatPrice(MAX_PRICE)}, with no more than two decimals.` };
  }
  if (stock !== null && !(Number.isInteger(stock) && stock >= 0 && stock <= MAX_STOCK)) {
    return { error: `Enter a whole quantity from 0 to ${MAX_STOCK.toLocaleString("en-US")}, or leave it empty.` };
  }

  await ensureSeeded();
  const existing = slug ? await productsCollection().findOne({ _id: slug }) : null;
  if (slug && !existing) return { error: "This product no longer exists." };
  if (featured && (await featuredFull(slug ?? ""))) return { error: FEATURED_FULL };

  const photoFile = upload(data, "photo");
  const cutoutFile = upload(data, "cutout");
  if (!existing && !photoFile) return { error: "Add a photo." };

  const saved: string[] = [];
  const store = async (file: File) => {
    const image = await uploadImage(file, randomUUID());
    saved.push(image.src);
    return image;
  };
  try {
    const newPhoto = photoFile && (await store(photoFile));
    const cutout = cutoutFile && (await store(cutoutFile));
    // Without a cutout, cards use the photo. Keep following it when only the photo changes.
    const followsPhoto = !existing || existing.image.src === existing.photo;
    const image = cutout ?? (followsPhoto && newPhoto ? newPhoto : existing!.image);
    const photo = newPhoto?.src ?? existing!.photo;
    const fields = { name, description, photoAlt, price, featured, visible, image, photo };

    if (existing) {
      await productsCollection().updateOne({ _id: existing._id }, {
        // Left alone unless the admin changed it, so orders paid while the form was open still count.
        $set: stockText === text(data, "stockBefore") ? fields : { ...fields, stock },
      });
      const kept = [image.src, photo];
      await cleanUp([existing.image.src, existing.photo].filter((src) => !kept.includes(src)));
    } else {
      await productsCollection().insertOne({ _id: await freeSlug(name), ...fields, stock, createdAt: new Date() });
    }
  } catch (error) {
    console.error(error);
    await cleanUp(saved);
    return { error: error instanceof ImageError ? error.message : "We couldn't save that. Try again." };
  }
  updateTag(PRODUCTS_TAG);
  return {};
}

export async function setProductFlag(slug: string, flag: "featured" | "visible", on: boolean): Promise<Result> {
  await requireAdmin();
  if (flag !== "featured" && flag !== "visible") return { error: "Unknown setting." };
  await ensureSeeded();
  if (flag === "featured" && on && (await featuredFull(slug))) return { error: FEATURED_FULL };
  await productsCollection().updateOne({ _id: String(slug) }, { $set: { [flag]: Boolean(on) } });
  updateTag(PRODUCTS_TAG);
  return {};
}

export async function deleteProduct(slug: string): Promise<Result> {
  await requireAdmin();
  await ensureSeeded();
  const product = await productsCollection().findOneAndDelete({ _id: String(slug) });
  if (product) await cleanUp([product.image.src, product.photo]);
  updateTag(PRODUCTS_TAG);
  return {};
}

export async function setMessageRead(id: string, read: boolean): Promise<Result> {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { error: "This message no longer exists." };
  await messagesCollection().updateOne({ _id: new ObjectId(id) }, { $set: { read: Boolean(read) } });
  refresh();
  return {};
}

export async function deleteMessage(id: string): Promise<Result> {
  await requireAdmin();
  if (ObjectId.isValid(id)) await messagesCollection().deleteOne({ _id: new ObjectId(id) });
  refresh();
  return {};
}
