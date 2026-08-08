"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { imageKitLoader } from "@/utils/imageKitLoader";
import { supabase } from "@/lib/supabaseClient";
import { getUser, logOut } from "../../utils/userAuthentication";
import { cn } from "@/lib/utils";
import { useFetchImage } from "./connection";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SwitchWithIcon } from "@/components/ui/switch-with-icon";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import {
  LuSearch,
  LuUser,
  LuMenu,
  LuChevronDown,
  LuMoon,
  LuSun,
  LuX,
  LuLoader,
  LuChevronRight,
} from "react-icons/lu";

// Constants for image paths matching your hook setup
const IMAGEKIT_URL_ENDPOINT = "https://ik.imagekit.io/popshackph";
const SUPABASE_PREFIX_1 =
  "https://qcoryxeyyoryglsqimft.supabase.co/storage/v1/object/public/Images/";
const SUPABASE_PREFIX_2 =
  "https://qcoryxeyyoryglsqimft.supabase.co/storage/v1/object/public/testing%20images/";

interface SearchItem {
  id: string;
  category: string;
  title: string;
  href: string;
  imageUrl: string;
}
const CategoryIcons = [
  {
    category: "Anime & TCGs",
    imageKitPath: "/icon-pokemon.png",
    title: "Pokemon",
    href: "/cards#pokemon",
  },
  {
    imageKitPath: "/icon-onepiece.png",
    title: "One Piece",
    href: "/cards#one-piece",
  },
  {
    imageKitPath: "/icon-mtg.png",
    title: "Magic the Gathering",
    href: "/cards#magic-the-gathering",
  },
  {
    imageKitPath: "/icon-cr.png",
    title: "Cookie Run",
    href: "/cards#cookie-run",
  },
  {
    imageKitPath: "/icon-rb.png",
    title: "Riftbound: League of Legends",
    href: "/cards#riftbound-lol",
  },
  {
    category: "Sports",
    imageKitPath: "/icon-nba.png",
    title: "NBA",
    href: "/cards#nba",
  },
  {
    imageKitPath: "/icon-fifa.png",
    title: "Fifa",
    href: "/cards#fifa",
  },
  {
    imageKitPath: "/icon-f1.png",
    title: "F1",
    href: "/cards#f1",
  },
  {
    category: "More",
    imageKitPath: "/icon-kayou.png",
    title: "Kayou",
    href: "/cards#kayou",
  },
  {
    imageKitPath: "/icon-cf.png",
    title: "CardFun",
    href: "/cards#cardfun",
  },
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

/**
 * Reusable Live-Search Input with Dropdown Suggestion
 */
export function LiveSearchBar({
  className,
  onSelectCallback,
}: {
  className?: string;
  onSelectCallback?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Helper to format ImageKit storage paths
  const formatImageUrl = (rawImage: string) => {
    if (!rawImage) return "";
    let path = rawImage;
    if (rawImage.startsWith(SUPABASE_PREFIX_1))
      path = rawImage.replace(SUPABASE_PREFIX_1, "");
    else if (rawImage.startsWith(SUPABASE_PREFIX_2))
      path = rawImage.replace(SUPABASE_PREFIX_2, "");
    return path ? `${IMAGEKIT_URL_ENDPOINT}/${path}` : "";
  };

  // Helper to resolve the correct href priority
  const resolveHref = (item: any) => {
    const rawTitle = (item.title || "").toLowerCase();
    const rawCategory = (item.category || "").toLowerCase();

    // 2. Check for CategoryIcons match
    const matchedCategory = CategoryIcons.find((cat) => {
      const iconTitle = cat.title.toLowerCase();
      const iconGroup = (cat.category || "").toLowerCase();

      return (
        rawTitle.includes(iconTitle) ||
        rawCategory.includes(iconTitle) ||
        (iconGroup && rawCategory.includes(iconGroup))
      );
    });

    if (matchedCategory?.href) {
      return matchedCategory.href;
    }

    // 3. MANDATORY FALLBACK: Guarantees a string is ALWAYS returned
    const page = item.page ? String(item.page).toLowerCase() : "";
    const category = item.category
      ? String(item.category).toLowerCase().replace(/\s+/g, "")
      : "";

    if (page || category) {
      return `/${page}#${category}`;
    }

    return "/"; // Final fallback so it NEVER returns undefined
  };

  // Live Supabase filter with 300ms debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsOpen(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setIsOpen(true);

    const timer = setTimeout(async () => {
      const searchTerm = `%${query.trim()}%`;
      const { data, error } = await supabase
        .from("images")
        .select("*")
        .or(`title.ilike.${searchTerm},category.ilike.${searchTerm}`)
        .neq("page", "Home")
        .neq("page", "All")
        .limit(6);

      if (!error && data) {
        const formatted = data.map((item: any) => ({
          id: item.id,
          category: item.category || "",
          title:
            item.title === "NULL" || item.title === "EMPTY"
              ? item.category
              : item.title || "",
          href: resolveHref(item),
          imageUrl: formatImageUrl(item.image || ""),
        }));
        setResults(formatted);
      }
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (href: string) => {
    setIsOpen(false);
    setQuery("");

    // 👈 Trigger drawer close callback if passed
    if (onSelectCallback) {
      onSelectCallback();
    }

    if (href.startsWith("http")) {
      window.open(href, "_blank");
    } else {
      router.push(href);
    }
  };

  return (
    <div className={cn("relative w-full", className)} ref={containerRef}>
      <InputGroup className="bg-blue dark:bg-pink border border-transparent focus-within:border-ring">
        <InputGroupInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setIsOpen(true)}
          className="font-medium text-white placeholder:text-white/70 dark:text-darkblue dark:placeholder:text-darkblue/70"
          placeholder="Search items..."
        />
        <InputGroupAddon>
          {loading ? (
            <LuLoader className="w-4 h-4 text-white animate-spin dark:text-darkblue" />
          ) : query ? (
            <LuX
              className="w-4 h-4 text-white cursor-pointer dark:text-darkblue hover:opacity-80"
              onClick={() => {
                setQuery("");
                setIsOpen(false);
              }}
            />
          ) : (
            <LuSearch className="text-pink/60 dark:text-blue/60" />
          )}
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <Kbd className="text-darkblue dark:text-pink bg-pink dark:bg-blue">
            ⌘K
          </Kbd>
        </InputGroupAddon>
      </InputGroup>

      {/* Floating Suggestions Panel */}
      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden bg-white rounded-lg shadow-xl dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          {results.length > 0 ? (
            <div className="max-h-[320px] overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
              {results.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item.href)}
                  className="flex items-center justify-between p-3 transition-colors cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800/60 gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative flex-shrink-0 w-9 h-9 overflow-hidden rounded bg-zinc-100 dark:bg-zinc-800">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          className="object-cover"
                          sizes="36px"
                        />
                      ) : (
                        <div className="flex items-center justify-center w-full h-full text-xs font-bold text-zinc-400">
                          {item.category?.[0] || "P"}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        {item.category}
                      </p>
                    </div>
                  </div>
                  <LuChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                </div>
              ))}
            </div>
          ) : !loading ? (
            <div className="p-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No results for "
              <span className="font-medium text-zinc-700 dark:text-zinc-200">
                {query}
              </span>
              "
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

/**
 * Top Search Header Component
 */
export default function Search() {
  const { theme, setTheme, systemTheme } = useTheme();
  const isDark =
    theme === "dark" || (theme === "system" && systemTheme === "dark");
  const { user } = getUser();

  return (
    <div className="flex items-center justify-end w-full gap-4 px-4">
      <div className="flex justify-end w-full max-w-xs gap-4 my-3 sm:max-w-xl">
        <LiveSearchBar className="hidden md:block max-w-sm" />
      </div>

      {user && (
        <>
          <Button className="items-center justify-end gap-1 text-lg font-medium bg-transparent text-primary-background hover:bg-transparent">
            <Link href="/admin/change-password">
              <LuUser />
            </Link>
          </Button>
          <button
            className="items-center justify-end gap-1 p-2 rounded-lg hover:bg-input/40 cursor-pointer"
            onClick={logOut}
          >
            <p className="text-sm font-semibold text-destructive">Log Out</p>
          </button>
        </>
      )}

      <SwitchWithIcon
        checked={isDark}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
        icon={isDark ? LuMoon : LuSun}
      />
    </div>
  );
}

/**
 * Primary Home Navbar Component
 */
export function NavbarHome() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const { items: cardsCategories } = useFetchImage("Cards", "Category");
  const { items: kpopCategories } = useFetchImage("Kpop", "Category");
  const { items: toysCategories } = useFetchImage("Toys", "Category");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const formatSlug = (title: string = "", page: string = "cards") => {
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    return `/${page.toLowerCase()}#${slug}`;
  };

  return (
    <nav className="flex justify-between px-4 border-t-2 md:mx-10 min-h-12 border-border-nav md:px-6">
      <div className="flex-row items-center hidden w-full gap-4 font-medium md:flex lg:gap-8">
        <Link href="/">Home</Link>

        {/* CARDS DROPDOWN */}
        <DropdownMenu>
          <DropdownMenuTrigger>Cards <LuChevronDown className="inline w-4 h-4" /></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem asChild><Link href="/cards" className="font-bold">VIEW ALL CARDS</Link></DropdownMenuItem>
            {(cardsCategories || []).map((cat) => (
              <DropdownMenuItem key={cat.id} asChild>
                <Link href={formatSlug(cat.title, "cards")}>{cat.title}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* K-POP DROPDOWN */}
        <DropdownMenu>
          <DropdownMenuTrigger>K-pop <LuChevronDown className="inline w-4 h-4" /></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem asChild><Link href="/kpop" className="font-bold">VIEW ALL K-POP</Link></DropdownMenuItem>
            {(kpopCategories || []).map((cat) => (
              <DropdownMenuItem key={cat.id} asChild>
                <Link href={formatSlug(cat.title, "kpop")}>{cat.title}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* TOYS DROPDOWN */}
        <DropdownMenu>
          <DropdownMenuTrigger>Toys <LuChevronDown className="inline w-4 h-4" /></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem asChild><Link href="/toys" className="font-bold">VIEW ALL TOYS</Link></DropdownMenuItem>
            {(toysCategories || []).map((cat) => (
              <DropdownMenuItem key={cat.id} asChild>
                <Link href={formatSlug(cat.title, "toys")}>{cat.title}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Link href="/contact">Contact Us</Link>
      </div>
    </nav>
  );
}