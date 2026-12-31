// Uploads product photos that ship with the site to Cloudinary and points the
// products in the database at them. Safe to run again: finished ones are skipped.
// Usage: bun run images-to-cloudinary
import { readFile } from "node:fs/promises";
import { MongoClient } from "mongodb";
import { uploadImage } from "../lib/cloudinary.mjs";
import { defaultProducts } from "../lib/default-products.ts";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is missing from .env.local.");
  process.exit(1);
}

const isLocal = (src) => src.startsWith("/");
const send = async (src, name) => uploadImage(new Blob([await readFile(new URL(`../public${src}`, import.meta.url))]), name);

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
try {
  const db = client.db(process.env.MONGODB_DB || "offscript");
  const settings = db.collection("settings");
  const collection = db.collection("products");
  const seeded = await settings.findOne({ _id: "products-seeded" });
  const products = seeded
    ? await collection.find().toArray()
    : defaultProducts.map(({ slug, ...product }, index) => ({ _id: slug, ...product, createdAt: new Date(index) }));

  for (const product of products) {
    if (!isLocal(product.photo) && !isLocal(product.image.src)) continue;
    const [photo, image] = await Promise.all([
      isLocal(product.photo) ? send(product.photo, `${product._id}-photo`).then(({ src }) => src) : product.photo,
      isLocal(product.image.src) ? send(product.image.src, `${product._id}-cutout`) : product.image,
    ]);
    const { _id, ...rest } = product;
    await collection.updateOne({ _id }, seeded ? { $set: { photo, image } } : { $set: { ...rest, photo, image } }, { upsert: !seeded });
    console.log(`Moved ${product.name}`);
  }
  // Marked last, so a run that stops halfway starts over instead of leaving products out.
  await settings.updateOne({ _id: "products-seeded" }, { $setOnInsert: { _id: "products-seeded" } }, { upsert: true });
  console.log("Done. Every product photo is on Cloudinary.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
