"use client";
import ProductCategory from "../components/productcategory";
import Product from "../components/product";
import { useFetchImage } from "../components/connection";

// Category Icons is pre defined and images will be saved in public folders
const CategoryIcons = [
  {
    category: "Sealed Album",
    imageKitPath: "/icon-kpop-album.png",
    title: "Sealed Album",
    href: "/kpop#sealedalbum",
  },
  {
    category: "Photocard",
    imageKitPath: "/icon-kpop-card.png",
    title: "Photocard",
    href: "/kpop#photocard",
  },
];
const KPOPCategories = ["Sealed Album", "Photocard"];

export default function Kpop() {
  // Pass 'Kpop' to fetch all matching entries in the database table
  const { items: fetchedCategories, loading: categoriesLoading } = useFetchImage("Kpop", "Category");

  const { items: products, loading: productsLoading } = useFetchImage("Kpop");

  const CategoryIcons = (fetchedCategories || []).map((cat) => {
    const slug = cat.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    return {
      title: cat.title,
      imageKitPath: cat.imageKitPath || cat.image || "",
      href: `/kpop#${slug}`,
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
          page="Kpop"
        />
      </div>
    </div>
  );
}
