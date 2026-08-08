"use client";

import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { UpdateBanner, UpdateCategory } from "./update-dialog";
import { DeleteBanner, DeleteCategory } from "./delete-dialog";
import { imageKitLoader } from "@/utils/imageKitLoader";
import { updateImage, deleteImage } from "@/utils/uploadImage";

interface SlideItem {
  id: string;
  image: string;
  imageKitPath?: string;
  cocolink?: string;
  [key: string]: any;
}

interface ManageCarouselDialogProps {
  isOpen: boolean;
  onClose: () => void;
  slides: SlideItem[];
  onRefresh?: () => void;
}

//edit and delete module for category/banner
export function ManageCarouselDialog({
  isOpen,
  onClose,
  slides = [],
  onRefresh,
}: ManageCarouselDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[90%] max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl">Manage Carousel Slides</DialogTitle>
          <DialogDescription>
            View, edit links/images, or delete existing carousel slides.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 my-4 divide-y divide-border">
          {slides.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              No carousel slides found.
            </p>
          ) : (
            slides.map((slide, index) => {
              const imageSrc = slide.imageKitPath || slide.image || "";

              return (
                <div
                  key={slide.id || index}
                  className="flex items-center justify-between py-3 gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-muted-foreground w-6">
                      #{index + 1}
                    </span>
                    <div className="relative w-24 h-14 rounded overflow-hidden bg-accent border shrink-0">
                      {imageSrc && (
                        <Image
                          src={imageSrc}
                          loader={imageKitLoader}
                          alt={`Slide ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground truncate max-w-[150px] md:max-w-xs">
                      {slide.cocolink || "No link attached"}
                    </div>
                  </div>

                  {/* UPDATE AND DELETE DIALOG ACTIONS */}
                  <div className="flex items-center gap-2">
                    <UpdateBanner banner={slide} onSuccess={onRefresh} />
                    <DeleteBanner banner={slide} onSuccess={onRefresh} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface CategoryItem {
  id: string | number;
  title: string;
  image: string;
  imageKitPath?: string;
}

interface ManageCategoryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  onRefresh?: () => void;
}

//edit and delete module for category list
export function ManageCategoryDialog({
  isOpen,
  onClose,
  categories = [],
  onRefresh,
}: ManageCategoryDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[90%] max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl">Manage Categories</DialogTitle>
          <DialogDescription>
            Edit category names/icons or remove existing categories.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 my-4 divide-y divide-border">
          {categories.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              No categories found.
            </p>
          ) : (
            categories.map((category, index) => {
              const imageSrc = category.imageKitPath || category.image || "";

              return (
                <div
                  key={category.id || index}
                  className="flex items-center justify-between py-3 gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-muted-foreground w-6">
                      #{index + 1}
                    </span>
                    <div className="relative w-12 h-12 rounded overflow-hidden bg-accent border shrink-0">
                      {imageSrc && (
                        <Image
                          src={imageSrc}
                          loader={imageKitLoader}
                          alt={category.title}
                          fill
                          className="object-contain p-1"
                        />
                      )}
                    </div>
                    <div className="text-sm font-medium truncate max-w-[180px] md:max-w-xs">
                      {category.title}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <UpdateCategory category={category} onSuccess={onRefresh} />
                    <DeleteCategory category={category} onSuccess={onRefresh} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface StoreSlideItem {
  id: string;
  image: string;
  imageKitPath?: string;
  cococartLink?: string;
  title?: string;
}

interface ManageStoreDialogProps {
  isOpen: boolean;
  onClose: () => void;
  slides: StoreSlideItem[];
  onRefresh?: () => void;
}

export function ManageStoreDialog({
  isOpen,
  onClose,
  slides = [],
  onRefresh,
}: ManageStoreDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[90%] max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl">Manage Store Slides</DialogTitle>
          <DialogDescription>
            View, edit images, or delete existing store slides.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 my-4 divide-y divide-border">
          {slides.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              No carousel slides found.
            </p>
          ) : (
            slides.map((slide, index) => {
              const imageSrc = slide.imageKitPath || slide.image || "";

              return (
                <div
                  key={slide.id || index}
                  className="flex items-center justify-between py-3 gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-muted-foreground w-6">
                      #{index + 1}
                    </span>
                    <div className="relative w-24 h-14 rounded overflow-hidden bg-accent border shrink-0">
                      {imageSrc && (
                        <Image
                          src={imageSrc}
                          loader={imageKitLoader}
                          alt={`Slide ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>
                  </div>

                  {/* UPDATE AND DELETE DIALOG ACTIONS */}
                  <div className="flex items-center gap-2">
                    <UpdateBanner banner={slide} onSuccess={onRefresh} />
                    <DeleteBanner banner={slide} onSuccess={onRefresh} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
