"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { CreateProduct } from "./create-dialog";
import { UpdateProduct } from "./update-dialog";
import { DeleteProduct } from "./delete-dialog";
import { updateImage, deleteImage } from "@/utils/uploadImage";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { imageKitLoader } from "@/utils/imageKitLoader";

import { getUser } from "../../utils/userAuthentication";
interface productDeets {
  id: string;
  title: string;
  imageKitPath: string;
  categories?: string;
  cococartLink?: string;
}

interface categoryIconDeets {
  category?: string;
  imageKitPath: string;
  title: string;
  href: string;
}
interface ProductProps {
  product: productDeets[];
  loading: boolean;
  categoriesList: string[];
  categoryIcons: categoryIconDeets[];
  page: string;
}

export default function Product({
  product = [],
  loading,
  categoriesList = [],
  categoryIcons = [],
  page,
}: ProductProps) {
  const { user } = getUser();

  const [activeProducts, setActiveProducts] = useState<productDeets[]>(product);
  useEffect(() => {
    setActiveProducts(product);
  }, [product]);

  const handleCreateProduct = (newProduct: productDeets) => {
    setActiveProducts((prev) => [...prev, newProduct]);
  };

  const handleUpdateProduct = async (
    updatedProduct: productDeets,
    file: File | null,
  ) => {
    const response = await updateImage({
      id: updatedProduct.id,
      pageDescription: {
        productName: updatedProduct.title,
        category: updatedProduct.categories ?? "",
        page: page,
      },
      file,
      oldImageUrl: updatedProduct.imageKitPath,
    });
    if (response) {
      setActiveProducts((prev) =>
        prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)),
      );
    }
  };

  const handleDeleteProduct = async (id: string, imageUrl: string) => {
    const response = await deleteImage(id, imageUrl);
    if (response) {
      setActiveProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="w-full col-span-10 px-4 mx-auto max-w-7xl">
      {user && (
        <CreateProduct
          className="absolute top-0 right-0 mt-4 mb-4 mr-3 md:mr-10"
          categories={categoriesList}
          page={page}
          onCreate={handleCreateProduct}
        />
      )}
      {categoriesList.map((category) => {
        // Filter products that belong to the current category
        const filteredProducts = activeProducts.filter(
          (p) => (p.categories?.toLowerCase() ?? "") === category.toLowerCase(),
        );

        const matchingIcon = categoryIcons.find(
          (icon) => icon.title.toLowerCase() === category.toLowerCase(),
        );

        const elementId = matchingIcon?.href.includes("#")
          ? matchingIcon.href.split("#")[1]
          : category.toLowerCase().replace(/\s+/g, "-");

        return (
          <div
            key={category}
            className="pt-6 my-8 mt-1 border-t first:border-t-0 border-border/40 first:pt-0"
          >
            <h4
              className="mt-8 mb-4 text-3xl font-extrabold tracking-wider uppercase subtitle text-foreground"
              id={elementId}
            >
              {category}
            </h4>
            {page === "Kpop" ? (
              loading ? (
                <div className="grid grid-rows-2 grid-flow-col auto-cols-[15rem] sm:auto-cols-[18.75rem] justify-start gap-5 pt-2 pb-5 overflow-x-auto custom-scrollbar snap-x mandatory scroll-smooth">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : filteredProducts.length > 0 ? (
                <div className="grid grid-rows-2 grid-flow-col auto-cols-[15rem] sm:auto-cols-[18.75rem] justify-start gap-5 pt-2 pb-5 overflow-x-auto custom-scrollbar snap-x mandatory scroll-smooth">
                  {filteredProducts.map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col h-auto overflow-hidden transition-all duration-300 border shadow-sm w-60 sm:w-75 bg-card text-card-foreground shrink-0 snap-start rounded-xl border-border hover:-translate-y-1 hover:shadow-lg group"
                    >
                      <ProductImage src={item.imageKitPath} alt={item.title} />
                      {user && (
                        <div
                          className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/20 p-1.5 rounded-lg backdrop-blur-xs z-10"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <UpdateProduct
                            className="text-white border-none dark:text-darkblue bg-input/20 dark:bg-input/80 hover:text-darkblue hover:bg-pink hover:dark:text-white hover:dark:bg-blue"
                            product={item}
                            categories={categoriesList}
                            onSubmit={(updatedProduct, file) =>
                              handleUpdateProduct(updatedProduct, file)
                            }
                          />
                          <DeleteProduct
                            className="border-none text-destructive dark:text-destructive bg-input/20 dark:bg-input/80 hover:text-white hover:bg-destructive hover:dark:text-white hover:dark:bg-destructive"
                            productId={item.id}
                            productTitle={item.title}
                            onDelete={() =>
                              handleDeleteProduct(item.id, item.imageKitPath)
                            }
                          />
                        </div>
                      )}

                      {/* Footer Content Area */}
                      <Link
                        href={
                          item.cococartLink ||
                          "https://www.facebook.com/popshackph"
                        }
                      >
                        <div className="flex flex-col items-center justify-center p-4 text-center border-t bg-muted/30 border-border">
                          <h3 className="w-full text-base font-bold tracking-tight truncate sm:text-lg text-foreground">
                            {item.title}
                          </h3>
                          <span className="text-xs font-medium text-muted-foreground mt-0.5 uppercase tracking-wider">
                            {item.categories}
                          </span>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-32 text-sm border-2 border-dashed rounded-xl border-border/60 bg-muted/10 text-muted-foreground">
                  No products available
                </div>
              )
            ) : loading ? (
              <div className="flex gap-5 pt-2 pb-5 overflow-x-auto custom-scrollbar snap-x mandatory scroll-smooth">
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="flex gap-5 pt-2 pb-5 overflow-x-auto custom-scrollbar snap-x mandatory scroll-smooth">
                {filteredProducts.map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-col h-auto overflow-hidden transition-all duration-300 border shadow-sm w-60 sm:w-75 bg-card text-card-foreground shrink-0 snap-start rounded-xl border-border hover:-translate-y-1 hover:shadow-lg group"
                  >
                    <ProductImage src={item.imageKitPath} alt={item.title} />
                    {user && (
                      <div
                        className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/20 p-1.5 rounded-lg backdrop-blur-xs z-10"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <UpdateProduct
                          className="text-white border-none dark:text-darkblue bg-input/20 dark:bg-input/80 hover:text-darkblue hover:bg-pink hover:dark:text-white hover:dark:bg-blue"
                          product={item}
                          categories={categoriesList}
                          onSubmit={(updatedProduct, file) =>
                            handleUpdateProduct(updatedProduct, file)
                          }
                        />
                        <DeleteProduct
                          className="border-none text-destructive dark:text-destructive bg-input/20 dark:bg-input/80 hover:text-white hover:bg-destructive hover:dark:text-white hover:dark:bg-destructive"
                          productId={item.id}
                          productTitle={item.title}
                          onDelete={() =>
                            handleDeleteProduct(item.id, item.imageKitPath)
                          }
                        />
                      </div>
                    )}
                    {/* Footer Content Area */}
                    <Link
                      href={
                        item.cococartLink ||
                        "https://www.facebook.com/popshackph"
                      }
                    >
                      <div className="flex flex-col items-center justify-center p-4 text-center border-t bg-muted/30 border-border">
                        <h3 className="w-full text-base font-bold tracking-tight truncate sm:text-lg text-foreground">
                          {item.title}
                        </h3>
                        <span className="text-xs font-medium text-muted-foreground mt-0.5 uppercase tracking-wider">
                          {item.categories}
                        </span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-sm border-2 border-dashed rounded-xl border-border/60 bg-muted/10 text-muted-foreground">
                No products available
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="relative w-full h-48 overflow-hidden sm:h-52 bg-muted">
      {!imageLoaded && (
        <Skeleton className="absolute inset-0 z-0 w-[105vw] h-full rounded-none" />
      )}
      <Image
        src={src}
        loader={imageKitLoader}
        alt={alt}
        fill
        onLoad={() => setImageLoaded(true)}
        className={`object-cover w-full h-full transition-opacity duration-500 hover:scale-105 ${
          imageLoaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="flex flex-col h-auto overflow-hidden border shadow-sm w-60 sm:w-64 bg-card shrink-0 rounded-xl border-border">
      <Skeleton className="w-full h-48 rounded-none sm:h-52" />
      <div className="flex flex-col items-center justify-center gap-2 p-4 border-t bg-muted/30 border-border">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="w-16 h-3" />
      </div>
    </div>
  );
}
