"use client";
import Link from "next/link";
import Image from "next/image";
import { imageKitLoader } from "@/utils/imageKitLoader";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import Search, { NavbarHome } from "./search";


export default function Navbar() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 bg-pink/70 dark:bg-blue/80 border-border-nav backdrop-blur-sm">
      <div className="flex items-center justify-between col h-14 md:h-16 lg:h-16 max-w-8xl lg:px-6">
        <Link
          href="/"
          className="text-xl font-black tracking-wider uppercase transition-opacity text-zinc-900 hover:opacity-80"
        >
          <Image
            src={
              resolvedTheme === "dark"
                ? "/popshackLogoPink.svg"
                : "/popshackLogo.svg"
            }
            loader={imageKitLoader}
            alt="Popshack Logo"
            loading="eager"
            width={120}
            height={30}
            className="inline-block w-auto mt-2 mr-2 h-30"
          />
        </Link>
        <Search />
      </div>
      <NavbarHome />
    </header>
  );
}
