import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "./db";
import { defaultProducts } from "./default-products";
import { LOW_STOCK, type Product, type StockedProduct } from "./products";

export const PRODUCTS_TAG = "products";

type ProductDoc = Omit<StockedProduct, "slug" | "stock"> & { _id: string; createdAt: Date; stock?: number | null };

export const productsCollection = () => getDb().collection<ProductDoc>("products");
const settings = () => getDb().collection<{ _id: string }>("settings");
const SEEDED = "products-seeded";

/** Every product, hidden ones included, straight from the database. */
export async function readProducts(): Promise<StockedProduct[]> {
  if (!process.env.MONGODB_URI || !(await settings().findOne({ _id: SEEDED }))) return defaultProducts;
  const docs = await productsCollection().find().sort({ createdAt: 1, _id: 1 }).toArray();
  return docs.map(({ _id, name, price, description, image, photo, photoAlt, featured, visible, stock }) => ({
    slug: _id, name, price, description, image, photo, photoAlt, featured, visible, stock: stock ?? null,
  }));
}

/** Copies the first drop into the database before the first edit. Safe to repeat. */
export async function ensureSeeded() {
  if (await settings().findOne({ _id: SEEDED })) return;
  await productsCollection().bulkWrite(
    defaultProducts.map(({ slug, ...product }, index) => ({
      updateOne: {
        filter: { _id: slug },
        update: { $setOnInsert: { ...product, createdAt: new Date(index) } },
        upsert: true,
      },
    })),
  );
  await settings().updateOne({ _id: SEEDED }, { $setOnInsert: { _id: SEEDED } }, { upsert: true });
}

/** Drops the exact quantity unless it's low enough to show. */
function toPublic({ stock, ...product }: StockedProduct): Product {
  return stock !== null && stock <= LOW_STOCK ? { ...product, left: stock } : product;
}

/** Products on sale. Cached until something changes in the dashboard. */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("hours");
  return (await readProducts()).filter((product) => product.visible).map(toPublic);
}

export const getProduct = async (slug: string) => (await getProducts()).find((product) => product.slug === slug);
