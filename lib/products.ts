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
};

export const MAX_FEATURED = 5;

export const formatPrice = (value: number) =>
  `${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
