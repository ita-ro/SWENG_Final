"use client";
import ProductCategory from "../components/productcategory";
import Product from "../components/product";
import { useFetchImage } from "../components/connection";

const CategoryIcons = [
  {
    category: "Toys",
    imageKitPath: "/icon-funko.png",
    title: "Funko Pops",
    href: "/toys#funkopop",
  },
  {
    imageKitPath: "/icon-hw.png",
    title: "Hot Wheels",
    href: "/toys#hotwheels",
  },
  {
    imageKitPath: "/icon-kh.png",
    title: "Kaido House",
    href: "/toys#kaido-house",
  },
  {
    imageKitPath: "/icon-figs.png",
    title: "Anime Figures",
    href: "/toys#anime-figures",
  },
];

const ToysCategories = [
  "Funko Pop",
  "Hot Wheels",
  "Kaido House",
  "Anime Figures",
];
export default function Toys() {
  const { items: fetchedCategories, loading: categoriesLoading } = useFetchImage("Toys", "Category");
  const { items: products, loading: productsLoading } = useFetchImage("Toys");

  const CategoryIcons = (fetchedCategories || []).map((cat) => {
    const slug = cat.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    return {
      title: cat.title,
      imageKitPath: cat.imageKitPath || cat.image || "",
      href: `/toys#${slug}`,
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
          loading={productsLoading}
          categoriesList={CategoriesList}
          categoryIcons={CategoryIcons}
          page="Toys"
        />
      </div>
    </div>
  );
}
