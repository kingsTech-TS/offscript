import type { StockedProduct } from "./products";

/** The first drop. Used until products are saved from the dashboard. */
const drop: Omit<StockedProduct, "featured" | "visible" | "stock">[] = [
  {
    slug: "varsity-slouch",
    name: "Varsity Slouch",
    price: 76_500,
    description: "Red and navy stripes with a clover patch and enough slouch to fold any way you like.",
    image: { src: "/beanies/varsity-slouch.webp", width: 548, height: 538 },
    photo: "/looks/varsity-slouch.webp",
    photoAlt: "Model with hands on their cheeks wearing a red and navy striped beanie",
  },
  {
    slug: "pink-camo",
    name: "Pink Camo",
    price: 90_500,
    description: "Hot pink camo with raised chrome-edge lettering across the brow.",
    image: { src: "/beanies/pink-camo.webp", width: 608, height: 594 },
    photo: "/looks/pink-camo.webp",
    photoAlt: "Model wearing a pink camo beanie, hand on chin",
  },
  {
    slug: "mustard-wave",
    name: "Mustard Wave",
    price: 56_000,
    description: "Mustard knit with a deep blue wave running right around the crown.",
    image: { src: "/beanies/mustard-wave.webp", width: 361, height: 393 },
    photo: "/looks/mustard-wave.webp",
    photoAlt: "Model wearing a mustard and blue beanie pulled over their eyes",
  },
  {
    slug: "orange-society",
    name: "Orange Society",
    price: 76_500,
    description: "Loud orange, metal star studs and tonal graphics. Wear it low.",
    image: { src: "/beanies/orange-society.webp", width: 511, height: 425 },
    photo: "/looks/orange-society.webp",
    photoAlt: "Model wearing an orange beanie with star studs against a red wall",
  },
  {
    slug: "hello-knit",
    name: "Hello Knit",
    price: 67_500,
    description: "Oatmeal rib with a stitched-on name tag, for people who skip introductions.",
    image: { src: "/beanies/hello-knit.webp", width: 501, height: 408 },
    photo: "/looks/hello-knit.webp",
    photoAlt: "Oatmeal ribbed beanie with a name tag patch on a black display head",
  },
  {
    slug: "letter-f",
    name: "Letter F",
    price: 80_500,
    description: "Purple and amber stripes with one oversized felt letter.",
    image: { src: "/beanies/letter-f.webp", width: 605, height: 437 },
    photo: "/looks/letter-f.webp",
    photoAlt: "Model wearing a purple and orange striped beanie with a red letter F",
  },
  {
    slug: "midnight-rib",
    name: "Midnight Rib",
    price: 58_500,
    description: "Deep blue textured rib, a pale contrast trim and a small metal charm.",
    image: { src: "/beanies/midnight-rib.webp", width: 324, height: 316 },
    photo: "/looks/midnight-rib.webp",
    photoAlt: "Two models, one in a blue ribbed beanie and one in a pink ribbed beanie",
  },
];

export const defaultProducts: StockedProduct[] = drop.map((product, index) => ({
  ...product,
  featured: index < 5,
  visible: true,
  stock: null,
}));
