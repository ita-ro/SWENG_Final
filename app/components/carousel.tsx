"use client";

import Image from "next/image";
import { imageKitLoader } from "@/utils/imageKitLoader";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { cn } from "@/lib/utils";

interface SlideItem {
  image?: string;
  imageKitPath?: string;
  href?: string;
}

interface CarouselHomeProps {
  slides?: SlideItem[];
  className?: string;
  arrowPosition?: "inside" | "outside";
}

export default function CarouselHome({
  slides = [],
  className,
  arrowPosition = "inside",
}: CarouselHomeProps) {
  // 1. Guard against null/empty slides array during loading
  const validSlides = (slides || []).filter((slide) =>
    Boolean(slide && (slide.image || slide.imageKitPath)),
  );

  if (validSlides.length === 0) {
    return null; // Renders nothing while fetching or if empty
  }

  const prevArrowClasses =
    arrowPosition === "outside"
      ? "left-4 md:-left-[19%] z-10"
      : "left-4 md:left-5 z-10";

  const nextArrowClasses =
    arrowPosition === "outside"
      ? "right-4 md:-right-[19%] z-10"
      : "right-4 md:right-5 z-10";

  return (
    <div className="w-full max-h-[410px] lg:max-h-[555px]">
      <Carousel
        opts={{
          align: "center",
          loop: true,
        }}
        plugins={[
          Autoplay({
            delay: 10000,
          }),
        ]}
        className="w-full max-w-[1050px] mx-auto"
      >
        <CarouselContent>
          {validSlides.map((slide, index) => {
            // 2. Safely resolve image path or full URL
            const imageSrc = slide.imageKitPath || slide.image || "";

            return (
              <CarouselItem key={index}>
                <div
                  className={cn(
                    "relative overflow-hidden w-full h-[410px] lg:h-[555px] rounded-sm shadow-lg",
                    className,
                  )}
                >
                  <Image
                    src={imageSrc}
                    loader={imageKitLoader}
                    alt={`Banner slide ${index + 1}`}
                    fill
                    className="object-cover"
                    priority={index === 0}
                  />
                  {/* Dark overlay for readability */}
                  <div className="absolute inset-0 bg-black/30" />
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <CarouselPrevious
          className={cn(
            prevArrowClasses,
            "bg-blue/80 dark:bg-pink/70 hover:bg-neutral-800 border-none h-10 w-10 md:h-17 md:w-17 rounded-full shadow-md",
          )}
        />
        <CarouselNext
          className={cn(
            nextArrowClasses,
            "bg-blue/80 dark:bg-pink/70 hover:bg-neutral-800 border-none h-10 w-10 md:h-17 md:w-17 rounded-full shadow-md",
          )}
        />
      </Carousel>
    </div>
  );
}
