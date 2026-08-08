"use client";
import Link from "next/link";
import Image from "next/image";
import { imageKitLoader } from "@/utils/imageKitLoader";
interface productCategoryDeets {
  category?: string;
  imageKitPath: string;
  title: string;
  href: string;
}

interface ProductCategoryProps {
  productCategory: productCategoryDeets[];
}

export default function ProductCategory({
  productCategory = [],
}: ProductCategoryProps) {
  return (
      <div className="w-full md:w-fit bg-pink/80 dark:bg-darkblue/80 backdrop-blur-md p-4 flex flex-row md:flex-col overflow-x-auto md:overflow-y-scroll gap-2 custom-scrollbar sticky top-16 md:top-24 z-40 md:h-[calc(100vh-6rem)] shadow-md md:shadow-none items-end md:items-stretch">
        {productCategory.map((category, index) => (
          <div
            key={index}
            className="flex flex-col items-center justify-end shrink-0 md:mb-2"
          >
            {category.category ? (
              <p className="w-full mb-1 text-xs font-semibold text-center md:text-sm text-darkblue/65 dark:text-pink/65 Regal-tracking whitespace-nowrap md:text-left">
                {category.category}
              </p>
            ) : (
              <div className="hidden h-6 md:block" />
            )}
            <Link
              href={category.href}
              className="flex flex-col items-center p-0 group min-w-20 md:min-w-0 md:w-full"
            >
              <div className="relative p-2 overflow-hidden transition-all rounded-lg w-14 h-14 md:w-16 md:h-16 group-hover:bg-background/20 shrink-0">
                <div className="relative w-full h-full">
                  <Image
                    src={category.imageKitPath}
                    loader={imageKitLoader}
                    alt={category.title}
                    fill
                    sizes="(max-w-768px) 56px, 64px"
                    className="object-contain"
                  />
                </div>
              </div>

              <span className="text-[10px] md:text-xs text-center text-foreground font-medium md:font-semibold line-clamp-2 md:line-clamp-none w-16 md:w-20 mt-1 wrap-break-words">
                {category.title}
              </span>
            </Link>
          </div>
        ))}
      </div>
  );
}
