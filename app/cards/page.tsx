"use client";

import Product from "../components/product";
import ProductCategory from "../components/productcategory";
import { useFetchImage } from "../components/connection";

const CategoryIcons = [
  {
    category: "Anime & TCGs",
    imageKitPath: "/icon-pokemon.png",
    title: "Pokemon",
    href: "/cards#pokemon",
  },
  {
    imageKitPath: "/icon-onepiece.png",
    title: "One Piece",
    href: "/cards#one-piece",
  },
  {
    imageKitPath: "/icon-mtg.png",
    title: "Magic the Gathering",
    href: "/cards#magic-the-gathering",
  },
  {
    imageKitPath: "/icon-cr.png",
    title: "Cookie Run",
    href: "/cards#cookie-run",
  },
  {
    imageKitPath: "/icon-rb.png",
    title: "Riftbound: League of Legends",
    href: "/cards#riftbound-lol",
  },
  {
    category: "Sports",
    imageKitPath: "/icon-nba.png",
    title: "NBA",
    href: "/cards#nba",
  },
  {
    imageKitPath: "/icon-fifa.png",
    title: "Fifa",
    href: "/cards#fifa",
  },
  {
    imageKitPath: "/icon-f1.png",
    title: "F1",
    href: "/cards#f1",
  },
  {
    category: "More",
    imageKitPath: "/icon-kayou.png",
    title: "Kayou",
    href: "/cards#kayou",
  },
  {
    imageKitPath: "/icon-cf.png",
    title: "CardFun",
    href: "/cards#cardfun",
  },
];

// Master list of categories to match your sidebar
const ALL_CATEGORIES = [
  "Pokemon",
  "One Piece",
  "Magic the Gathering",
  "Cookie Run",
  "Riftbound: League of Legends",
  "NBA",
  "FIFA",
  "F1",
  "Kayou",
  "CardFun",
];
export default function Cards() {
  const { items: fetchedCategories, loading: categoriesLoading } = useFetchImage("Cards", "Category");

  const { items: products, loading: productsLoading } = useFetchImage("Cards");

  const CategoryIcons = (fetchedCategories || []).map((cat) => {
    const cleanTitle = cat.title.split("#").pop()?.split("/").pop();
    const slug = cleanTitle ?? ""
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    return {
      title: cat.title,
      imageKitPath: cat.imageKitPath || cat.image || "",
      href: `/cards#${slug}`,
      category: (cat as any).sectionGroup || undefined,
    };
  });

  const CategoriesList = (fetchedCategories || []).map((cat) => cat.title);
  return (
    <div className="flex flex-col md:grid md:grid-cols-[auto_1fr] md:items-start relative">
      <ProductCategory productCategory={CategoryIcons} />
      {/* Main Products Display Track */}
      <div className="relative w-auto px-1 overflow-hidden md:px-0">
        <Product
          product={products}
          loading={productsLoading || categoriesLoading}
          categoriesList={CategoriesList}
          categoryIcons={CategoryIcons}
          page="Cards"
        />
      </div>
    </div>
  );
}
