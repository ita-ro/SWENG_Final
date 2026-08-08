import { supabase } from "../lib/supabaseClient";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { StringValidation } from "zod/v3";

interface jsonData {
  productName?: string; // for the other create that doesn't have a product name
  category: string;
  page: string;
  cococartlink?: string;
}
interface UploadImageProps {
  pageDescription: jsonData;
  file: File;
}
interface UpdateImageProps {
  id: string;
  pageDescription: jsonData;
  file?: File | null;
  oldImageUrl?: string;
}

export async function uploadImage({ file, pageDescription }: UploadImageProps) {
  if (!file) {
    console.error("No file provided for upload.");
    return false;
  }

  const fileExtension = file.name.split(".").pop();
  const uniqueId = crypto.randomUUID();
  const filePath = `${uniqueId}-${Date.now()}.${fileExtension}`;
  // const router = useRouter();
  try {
    const { data: storageData, error: storageError } = await supabase.storage
      .from("Images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (storageError) {
      console.error("Supabase storage error:", storageError.message);
      return false;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("Images").getPublicUrl(filePath);

    if (publicUrl) {
      console.log("Public URL of uploaded file:", publicUrl);
      const { data: dbData, error: dbError } = await supabase
        .from("images")
        .insert({
          image: publicUrl,
          title: pageDescription.productName,
          category: pageDescription.category,
          page: pageDescription.page,
          cococartLink: pageDescription.cococartlink,
        })
        .select();

      if (dbError) {
        console.error("Error inserting into images table:", dbError.message);
        return false;
      } else {
        console.log("Inserted into images table: ", dbData);
        // router.refresh
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error("Unexpected error:", error);
    return false;
  }
}

// update image
export async function updateImage({
  id,
  pageDescription,
  file,
  oldImageUrl,
}: UpdateImageProps) {
  try {
    let publicUrl: string | undefined;
    console.log("Update id is: ", id);

    if (file) {
      const fileExtension = file.name.split(".").pop();
      const filePath = `${crypto.randomUUID()}-${Date.now()}.${fileExtension}`;

      const { error: storageError } = await supabase.storage
        .from("Images")
        .upload(filePath, file, { cacheControl: "3600", upsert: false });

      if (storageError) {
        console.error("Storage error:", storageError.message);
        return false;
      }

      const {
        data: { publicUrl: url },
      } = supabase.storage.from("Images").getPublicUrl(filePath);
      publicUrl = url;

      // fetch the image link and split to get the storage image link

      const { data, error } = await supabase
        .from("images")
        .select("image")
        .eq("id", id)
        .single();
      const oldImageURL = data?.image;
      if (error) {
        console.log(error);
      }
      const oldFilePath = oldImageURL.split("/Images/").pop();
      console.log("Old File Path: ", oldFilePath);
      if (oldFilePath) {
        const { error: removeError } = await supabase.storage
          .from("Images")
          .remove([oldFilePath]);
        if (removeError) {
          console.error("Failed to delete old image:", removeError.message);
        }
      }
    }

    const updatePayload: Record<string, any> = {
      title: pageDescription.productName,
      category: pageDescription.category,
      page: pageDescription.page,
      cococartLink: pageDescription.cococartlink,
    };
    if (publicUrl) updatePayload.image = publicUrl;

    const { data, error } = await supabase
      .from("images")
      .update(updatePayload)
      .eq("id", id)
      .select();

    if (error) {
      console.error("Update error:", error.message);
      return false;
    }

    if (!data || data.length === 0) {
      // ADD THIS CHECK
      console.error("No rows updated — check RLS policies or id.");
      return false;
    }
    return true;
  } catch (err) {
    console.error("Unexpected error:", err);
    return false;
  }
}

// delete image
export async function deleteImage(id: string, imageUrl?: string) {
  try {
    if (imageUrl) {
      const filePath = imageUrl.split("/Images/").pop();
      if (filePath) await supabase.storage.from("Images").remove([filePath]);
    }

    const { data, error } = await supabase
      .from("images")
      .delete()
      .eq("id", id)
      .select();

    if (error) {
      console.error("Delete error:", error.message);
      return false;
    }
    if (!data || data.length === 0) {
      console.error("No rows deleted — check RLS policies or id.");
      return false;
    }

    return true;
  } catch (err) {
    console.error("Unexpected error:", err);
    return false;
  }
}
