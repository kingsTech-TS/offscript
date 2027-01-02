export type Product = {
  /** Fixed once created, because links, carts and orders use it. */
  slug: string;
  name: string;
  price: number;
  description: string;
  /** Beanie cutout and its pixel size. */
  image: { src: string; width: number; height: number };
  photo: string;
  photoAlt: string;
  featured: boolean;
  visible: boolean;
  /** How many remain. Only set at LOW_STOCK or fewer, because everything here reaches the browser. */
  left?: number;
};

/** The full record. Keep it on the server and in the dashboard. */
export type StockedProduct = Omit<Product, "left"> & {
  /** null means the quantity isn't tracked, so it never sells out. */
  stock: number | null;
};

/** Customers see the quantity from here down. */
export const LOW_STOCK = 10;
export const MAX_STOCK = 1_000_000;

export const MAX_FEATURED = 5;

/** In naira. */
export const MAX_PRICE = 10_000_000;

/** Naira, with kobo only when there are any: ₦76,500 or ₦76,500.50. */
export const formatPrice = (value: number) =>
  `₦${value.toLocaleString("en-NG", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 })}`;
