"use client";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { imageKitLoader } from "@/utils/imageKitLoader";
import { useRef, useState, useEffect } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useFetchImage } from "./connection";
import { CreateProduct } from "./create-dialog";
import { getUser } from "@/utils/userAuthentication";
import { UpdateProduct } from "./update-dialog";
import { DeleteProduct } from "./delete-dialog";
import { updateImage, deleteImage } from "@/utils/uploadImage";

interface featuredDeets {
  id: string;
  title: string;
  imageKitPath: string;
  categories?: string;
  cococartLink?: string;
}

export default function Featured() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const { items: cards } = useFetchImage("Home", "Featured");
  const { user } = getUser();

  const [activeProducts, setActiveProducts] = useState<featuredDeets[]>(cards);
  useEffect(() => {
    setActiveProducts(cards);
  }, [cards]);
  
    const handleCreateProduct = (newProduct: featuredDeets) => {
      setActiveProducts((prev) => [...prev, newProduct]);
    };
  
    const handleUpdateProduct = async (
      updatedProduct: featuredDeets,
      file: File | null,
    ) => {
      const response = await updateImage({
        id: updatedProduct.id,
        pageDescription: {
          productName: updatedProduct.title,
          category: updatedProduct.categories ?? "",
          page: "Home",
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

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;

    const container = scrollRef.current;
    const cardWidth = container.clientWidth * 0.8;

    container.scrollBy({
      left: direction === "left" ? -cardWidth : cardWidth,
      behavior: "smooth",
    });
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;

    isDragging.current = true;
    startX.current = e.pageX;
    scrollLeft.current = scrollRef.current.scrollLeft;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !scrollRef.current) return;

    e.preventDefault();

    const walk = e.pageX - startX.current;

    scrollRef.current.scrollLeft = scrollLeft.current - walk;
  };

  const stopDragging = () => {
    isDragging.current = false;
  };

  return (
    <>
      <h2
        className="title text-5xl text-center md:text-[400%] mb-15 md:mb-5 mt-10 text-darkblue dark:text-white"
        style={{ letterSpacing: 1.5 }}
        id="featured"
      >
        Featured Products
      </h2>
      {user && (
        <div className="flex justify-end my-4 mr-3 md:mr-10 gap-2">
          <CreateProduct
            className="static top-auto right-auto mb-0 mr-0"
            page="Home"
            category="Featured"
          />
        </div>
      )}
      <div className="px-4 md:px-16 rounded-2xl">
        <div className="relative mx-auto max-w-[95vw] lg:max-w-[1680px]">
          {/* Left arrow */}
          <button
            onClick={() => scroll("left")}
            className="absolute left-4 top-[45%] -translate-y-1/2 z-10 bg-white dark:bg-gray-800 shadow-md rounded-full p-2 hover:scale-110 transition-transform"
          >
            <LuChevronLeft className="w-5 h-5" />
          </button>

          {/* Scrollable row */}
          <div
            ref={scrollRef}
            className="flex gap-5 px-5 pb-5 overflow-x-auto md:px-20 scrollbar-hide scroll-smooth snap-x snap-mandatory overscroll-x-contain"
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={stopDragging}
            onMouseLeave={stopDragging}
          >
            {activeProducts.map((card, index) => (
              <a
                key={index}
                className="flex flex-col w-64 gap-3 group shrink-0 lg:w-80 snap-start"
              >
                <div className="relative w-full overflow-hidden aspect-square rounded-xl">
                  <Image
                    src={card.imageKitPath}
                    loader={imageKitLoader}
                    alt={card.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    priority={index === 0}
                  />
                  <Badge className="absolute z-10 text-purple-700 top-2 left-2 bg-purple-50 dark:bg-purple-950 dark:text-purple-300">
                    New!
                  </Badge>
                  {user && (
                    <div
                      className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/20 p-1.5 rounded-lg backdrop-blur-xs z-10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <UpdateProduct
                        className="text-white border-none dark:text-darkblue bg-input/20 dark:bg-input/80 hover:text-darkblue hover:bg-pink hover:dark:text-white hover:dark:bg-blue"
                        product={card}
                        onSubmit={(updatedProduct, file) =>
                          handleUpdateProduct(updatedProduct, file)
                        }
                      />
                      <DeleteProduct
                        className="border-none text-destructive dark:text-destructive bg-input/20 dark:bg-input/80 hover:text-white hover:bg-destructive hover:dark:text-white hover:dark:bg-destructive"
                        productId={card.id}
                        productTitle={card.title}
                        onDelete={() =>
                          handleDeleteProduct(card.id, card.imageKitPath)
                        }
                      />
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-1 px-1">
                  <span className="text-base font-semibold leading-tight text-center">
                    {card.title}
                  </span>
                </div>
              </a>
            ))}
          </div>

          {/* Right arrow */}
          <button
            onClick={() => scroll("right")}
            className="absolute right-4 top-[45%] -translate-y-1/2 z-10 bg-white dark:bg-gray-800 shadow-md rounded-full p-2 hover:scale-110 transition-transform"
          >
            <LuChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </>
  );
}
