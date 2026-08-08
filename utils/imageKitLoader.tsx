// utils/imageKitLoader.ts

interface ImageKitLoaderProps {
  src: string;
  width: number;
  quality?: number;
}

export const imageKitLoader = ({
  src,
  width,
  quality,
}: ImageKitLoaderProps): string => {
  if (!src) return "";

  // 1. If src is already a full http/https URL, return it directly so ImageKitLoader doesn't break it
  if (src.startsWith("http://") || src.startsWith("https://")) {
    return src;
  }

  // 2. Clean up any leading slash (e.g., "/pokemon.png" -> "pokemon.png")
  const cleanSrc = src.startsWith("/") ? src.slice(1) : src;

  // 3. Your ImageKit Endpoint
  const urlEndpoint = "https://ik.imagekit.io/popshackph";

  // 4. Construct ImageKit optimization parameters
  const params = [`w-${width}`];
  if (quality) {
    params.push(`q-${quality}`);
  }

  return `${urlEndpoint}/${cleanSrc}?tr=${params.join(",")}`;
};
