"use client";

import CarouselHome from "./carousel";
import Link from "next/link";
import { useFetchImage } from "./connection";
import { useState } from "react";
import { ManageStoreDialog } from "./managehomepage";
import { CreateStoreSlide } from "./create-dialog";
import { getUser } from "@/utils/userAuthentication";
import { Button } from "@/components/ui/button";
import { LuSettings } from "react-icons/lu";

export default function StoreMap() {
  const {
    items: storeItems,
    refetch,
    loading,
  } = useFetchImage("Home", "Store");
  const [isManageStoreOpen, setIsManageStoreOpen] = useState(false);

  const handleRefresh = () => {
    if (typeof refetch === "function") {
      refetch();
    } else {
      window.location.reload(); // Fallback if hook doesn't provide refetch
    }
  };

  const storeSlides = (storeItems || [])
    .filter((item) => Boolean(item && (item.image || item.imageKitPath)))
    .map((item) => ({
      image: item.image || "",
      imageKitPath: item.imageKitPath || "",
    }));

  const { user } = getUser();

  return (
    <>
      <div className="bg-pink dark:bg-blue">
        <h2
          className="pt-4 mb-6 text-5xl font-bold text-center title sm:text-6xl md:text-7xl text-darkblue dark:text-white lg:text-left"
          style={{ letterSpacing: 0 }}
          id="store"
        >
          See you!
        </h2>
        {user && (
          <div className="flex justify-end my-4 mr-3 md:mr-10 gap-2">
            <Button
              variant="outline"
              onClick={() => setIsManageStoreOpen(true)}
              className="gap-1.5 bg-background"
            >
              <LuSettings className="w-4 h-4" />
              Manage Store Slides
            </Button>
            <CreateStoreSlide />
          </div>
        )}
        {user && (
          <>
            <ManageStoreDialog
              isOpen={isManageStoreOpen}
              onClose={() => setIsManageStoreOpen(false)}
              slides={storeItems || []}
              onRefresh={handleRefresh}
            />
          </>
        )}
        <div className="flex flex-col items-center justify-center px-4 pb-10 mb-10 lg:flex-row lg:gap-10">
          <div className="w-full max-w-[750px] h-[500px] overflow-hidden">
            <CarouselHome slides={storeSlides} arrowPosition="inside" />
          </div>

          <div className="flex flex-col items-center justify-center w-full max-w-md text-center">
            {/* Mobile-responsive wrapper that maintains exact 500x400 size on sm screens and above */}
            <div className="w-full sm:w-[500px] h-[300px] sm:h-[400px]">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3920.2665362879225!2d122.54891207552059!3d10.713913360342758!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33aee585bba41401%3A0xb7232609d0953380!2sPopShack!5e0!3m2!1sen!2sph!4v1782216188871!5m2!1sen!2sph"
                loading="lazy"
                className="w-full h-full border-0"
              />
            </div>

            <Link
              href="https://maps.app.goo.gl/W3t8EdBgjizx5Pqg9"
              className="mt-4 px-2 text-sm font-semibold sm:text-base text-blue dark:text-foreground hover:underline"
            >
              2nd Floor, SM City Iloilo, <br /> Senator Benigno S. Aquino Jr.
              Ave, <br /> Mandurriao, Iloilo City, 5000 Iloilo
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
