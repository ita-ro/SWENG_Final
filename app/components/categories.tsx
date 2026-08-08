import Link from "next/link";
import { imageKitLoader } from "@/utils/imageKitLoader";
import Image from "next/image";
import { useFetchImage } from "./connection";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LuSettings } from "react-icons/lu";
import { ManageCategoryDialog } from "./managehomepage";
import { CreateCategory } from "./create-dialog";
import { getUser } from "../../utils/userAuthentication"; 
// const CategoryIcons = [
//   { image: "/icon-pokemon.png", title: "Pokemon" },
//   { image: "/icon-nba.png", title: "NBA", href: "/cards#nba" },
//   { image: "/icon-fifa.png", title: "Fifa", href: "/cards#fifa" },
//   { image: "/icon-f1.png", title: "F1", href: "/cards#f1" },
//   { image: "/icon-onepiece.png", title: "One Piece", href: "/cards#one-piece" },
//   {
//     image: "/icon-mtg.png",
//     title: "Magic the Gathering",
//     href: "/cards#magic-the-gathering",
//   },
//   { image: "/icon-cr.png", title: "Cookie Run", href: "/cards#cookie-run" },
//   {
//     image: "/icon-rb.png",
//     title: "Riftbound: League of Legends",
//     href: "/cards#riftbound-lol",
//   },
//   { image: "/icon-kayou.png", title: "Kayou", href: "/cards#kayou" },
//   { image: "/icon-cf.png", title: "CardFun", href: "/cards#cardfun" },
//   {
//     image: "/icon-kpop-album.png",
//     title: "K-Pop Sealed Albums",
//     href: "/kpop#albums",
//   },
//   {
//     image: "/icon-kpop-card.png",
//     title: "K-Pop Photocards",
//     href: "/kpop#photocards",
//   },
//   { image: "/icon-funko.png", title: "Funkopop", href: "/toys#funkopop" },
//   { image: "/icon-hw.png", title: "Hotwheels", href: "/toys#hotwheels" },
//   { image: "/icon-kh.png", title: "Kaido House", href: "/toys#kaido-house" },
//   {
//     image: "/icon-figs.png",
//     title: "Anime Figures",
//     href: "/toys#anime-figures",
//   },
// ];

export default function Categories() {
  const [isManageCategoryOpen, setIsManageCategoryOpen] = useState(false);
  const { user } = getUser();

  const { items: cards } = useFetchImage("Cards", "Category");
  const { items: kpop } = useFetchImage("Kpop", "Category");
  const { items: toys } = useFetchImage("Toys", "Category");
  const { items: all } = useFetchImage("All", "Category");
  const categoryItems = [...(cards || []), ...(kpop || []), ...(toys || []), ...(all || [])]

  const CategoryIcons = (categoryItems || [])
    .filter((item) => Boolean(item && (item.image || item.imageKitPath)))
    .map((item) => ({
      id: item.id,
      image: item.imageKitPath || "",
      title: item.title || "No image title",
    }));
  
  const handleRefresh = () => {
      window.location.reload();
  };
  return (
    <>
      <div className="bg-pink dark:bg-blue">
        <h2
          className="title text-5xl text-center md:text-[400%] mb-5 mt-10 text-darkblue dark:text-white pt-7"
          style={{ letterSpacing: 1.5 }}
          id="featured"
        >
          Housing your favorite Pop Culture Collectibles in the Philippines
        </h2>
        {user && (
          <div className="flex justify-end my-4 mr-3 md:mr-10 gap-2">
            <Button
              variant="outline"
              onClick={() => setIsManageCategoryOpen(true)}
              className="gap-1.5 bg-background"
            >
              <LuSettings className="w-4 h-4" />
              Manage Categories
            </Button>
            <CreateCategory/>
          </div>
        )}
        {user && (
            <ManageCategoryDialog
              isOpen={isManageCategoryOpen}
              onClose={() => setIsManageCategoryOpen(false)}
              categories={categoryItems || []}
              onRefresh={handleRefresh}
            />
        )}
        <div className="w-full px-4 py-6 overflow-x-auto md:justify-center bg-pink dark:bg-blue">
          <div className="flex items-center w-full gap-3 pb-2 overflow-x-auto overflow-y-hidden md:pb-0 md:justify-center scrollbar-none ">
            {CategoryIcons.map((category, index) => (
              <div
                key={index}
                className="group flex flex-col items-center shrink-0 p-0 min-w-[105px] md:min-w-[70px] hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700"
                role="button"
              >
                <div className="relative w-16 h-16 p-2 overflow-hidden transition-shadow md:w-20 md:h-20 group-hover:shadow-md">
                  <div className="relative w-full h-full">
                    <Image
                      src={category.image}
                      loader={imageKitLoader}
                      alt={category.title}
                      fill
                      sizes="(max-width: 768px) 64px, 100px"
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
