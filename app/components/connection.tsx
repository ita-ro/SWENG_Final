"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "../../lib/supabaseClient";

const IMAGEKIT_URL_ENDPOINT = "https://ik.imagekit.io/popshackph";
const SUPABASE_PUBLIC_PREFIX_1 =
  "https://qcoryxeyyoryglsqimft.supabase.co/storage/v1/object/public/Images/";
const SUPABASE_PUBLIC_PREFIX_2 =
  "https://qcoryxeyyoryglsqimft.supabase.co/storage/v1/object/public/testing%20images/";

interface FormattedItem {
  id: string;
  categories: string;
  category: string;
  image: string;
  title: string;
  href: string;
  imageKitPath: string;
  imageKitImageUrl: string;
  cococartLink?: string;
}

export function useFetchImage(pageName: string, category?: string) {
  const [items, setItems] = useState<FormattedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // 1. Move fetch logic into useCallback
  const fetchItems = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    let query = supabase.from("images").select("*").eq("page", pageName);

    if (category) {
      query = query.eq("category", category);
    }
    const { data, error } = await query.order("created_at", {
      ascending: false,
    });
    if (error) {
      console.error("Supabase error:", error.message);
      setErrorMessage(error.message);
      setItems([]);
    } else if (data) {
      const formatted = data.map((item: any) => {
        const rawImage = item.image || "";
        let imagePath = "";

        if (rawImage.startsWith(SUPABASE_PUBLIC_PREFIX_1)) {
          imagePath = rawImage.replace(SUPABASE_PUBLIC_PREFIX_1, "");
        } else if (rawImage.startsWith(SUPABASE_PUBLIC_PREFIX_2)) {
          imagePath = rawImage.replace(SUPABASE_PUBLIC_PREFIX_2, "");
        } else {
          imagePath = rawImage;
        }

        return {
          id: item.id,
          categories: item.category || "",
          category: item.category || "",
          image: item.image || "",
          title:
            item.title === "NULL" || item.title === "EMPTY"
              ? item.category
              : item.title || "",
          href: `/${item.page?.toLowerCase() || ""}#${
            item.category?.toLowerCase().replace(/\s+/g, "") || ""
          }`,
          imageKitPath: imagePath,
          imageKitImageUrl: imagePath
            ? `${IMAGEKIT_URL_ENDPOINT}/${imagePath}`
            : "",
          cococartLink: item.cococartLink,
        };
      });

      setItems(formatted);
    }

    setLoading(false);
  }, [pageName, category]); // Dependency array ensures function recreates if arguments change

  // 2. Call fetchItems in useEffect when arguments change
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // 3. Return refetch (pointing to fetchItems) in the object
  return { items, loading, errorMessage, refetch: fetchItems };
}
