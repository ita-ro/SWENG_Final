"use client";

import { useEffect, useState } from "react";
import CarouselHome from "./components/carousel";
import ShopNowButton from "./components/shopnow";
// import { LuLoader } from "react-icons/lu";
import Featured from "./components/featured";
import StoreMap from "./components/store";
import Categories from "./components/categories";
import { useFetchImage } from "./components/connection";
import { CreateBanner, CreateProduct } from "./components/create-dialog";
import {
  ManageCarouselDialog,
  ManageCategoryDialog,
} from "./components/managehomepage";
import { Button } from "@/components/ui/button";
import { LuSettings, LuLoader } from "react-icons/lu";
// conse slide = { image: "/pokemon-banner.jpg", title: "Pokemon", href: "/pokemon", },
//   { image: "/nba (2).png", title: "NBA", href: "/nba", },
//   { image: "/kpop.png", title: "K-pop", href: "/kpop", },
import { getUser } from "../utils/userAuthentication";
import { Skeleton } from "@/components/ui/skeleton";
export default function Home() {
  const {
    items: bannerItems,
    refetch,
    loading,
  } = useFetchImage("Home", "Banner");
  const { items: categoryItems } = useFetchImage("All", "Category");
  const [isLoading, setIsLoading] = useState(false);
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [isManageCategoryOpen, setIsManageCategoryOpen] = useState(false);

  const handleRefresh = () => {
    if (typeof refetch === "function") {
      refetch();
    } else {
      window.location.reload(); // Fallback if hook doesn't provide refetch
    }
  };
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  });
  // const [isLoading, setIsLoading] = useState(true);

  // useEffect(() => {
  //   const timer = setTimeout(() => setIsLoading(false), 5000); // 5s for testing
  //   return () => clearTimeout(timer);
  // }, []);

  // if (isLoading) {
  //   return (
  //     <div className="flex items-center justify-center w-full h-screen">
  //       <LuLoader className="w-8 h-8 animate-spin text-muted-foreground" />
  //     </div>
  //   );
  // }
  // Filter & format slides cleanly
  // Map and filter valid banner items to prevent undefined image crashes
  const slides = (bannerItems || [])
    .filter((item) => Boolean(item && (item.image || item.imageKitPath)))
    .map((item) => ({
      image: item.image || "",
      imageKitPath: item.imageKitPath || "",
      href: item.href || "#",
    }));

  const { user } = getUser();
  return loading ? (
    <LoadingScreen message="Fetching data and images..." />
  ) : (
    <div className="relative pt-15 lg:pt-0">
      {user && (
        <div className="absolute top-0 right-0 mt-3.5 mr-3 md:mr-10 z-10 flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setIsManageOpen(true)}
            className="gap-1.5"
          >
            <LuSettings className="w-4 h-4" />
            Manage Slides
          </Button>
          <CreateBanner />
        </div>
      )}
      {user && (
        <ManageCarouselDialog
          isOpen={isManageOpen}
          onClose={() => setIsManageOpen(false)}
          slides={bannerItems || []}
          onRefresh={handleRefresh}
        />
      )}

      <CarouselHome slides={slides} arrowPosition="inside" />

      <ShopNowButton />
      {user && (
        <ManageCategoryDialog
          isOpen={isManageCategoryOpen}
          onClose={() => setIsManageCategoryOpen(false)}
          categories={categoryItems || []}
          onRefresh={handleRefresh}
        />
      )}
      <Categories />
      <Featured />
      <StoreMap />
    </div>
  );
}

function LoadingScreen({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md transition-all">
      <div className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-card border border-border/50 shadow-xl">
        <LuLoader className="w-10 h-10 animate-spin text-pink dark:text-blue" />
        <p className="text-sm font-semibold tracking-wide text-muted-foreground animate-pulse">
          {message}
        </p>
      </div>
    </div>
  );
}
