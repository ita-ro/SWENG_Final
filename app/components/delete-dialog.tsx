import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LuTrash2 } from "react-icons/lu";
import { deleteImage } from "../../utils/uploadImage";
import { SuccessAlert, DangerAlert } from "./alert";
import { useTimedAlert } from "@/utils/useTimedAlert";

interface FAQ {
  id: number;
  value: string;
  question: string;
  answer: string;
}

interface DeleteFAQProps {
  className: string;
  faq: FAQ;
  onDelete: (id: number) => void;
}

// --- DELETE ---
export function DeleteFAQ({ className = "", faq, onDelete }: DeleteFAQProps) {
  const [open, setOpen] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();

  // Handle deletion
  const handleDelete = () => {
    onDelete(faq.id);
    try {
      if (success) {
        success.trigger();
      }
    } catch (error) {
      console.error("Delete failed:", error);
      danger.trigger();
    } finally {
      setOpen(false);
    }
  };
  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Successfully deleted FAQ!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Failed to delete FAQ. Please try again."
          isOpen={danger.visible}
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className={className}>
            <LuTrash2 />
          </Button>
        </DialogTrigger>
        <DialogContent className="w-[80%]">
          <DialogHeader>
            <DialogTitle className="text-2xl">Edit FAQ</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this FAQ? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <Field data-disabled>
            <Label htmlFor="question">Question</Label>
            <Input value={faq.question} disabled />
          </Field>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// DELETE PRODUCT
interface DeleteProductProps {
  className: string;
  productId: string;
  productTitle: string;
  onDelete: (id: string) => void;
}

export function DeleteProduct({
  className = "",
  productId,
  productTitle,
  onDelete,
}: DeleteProductProps) {
  const [open, setOpen] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();

  const handleDeleteExecute = () => {
    onDelete(productId);
    try {
      if (success) {
        success.trigger();
      }
    } catch (error) {
      console.error("Delete failed:", error);
      danger.trigger();
    } finally {
      setOpen(false);
    }
  };

  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Successfully deleted product!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Product deletion failed. Please try again."
          isOpen={danger.visible}
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className={className}
            type="button"
          >
            <LuTrash2 className="w-4 h-4 text-destructive/80 group-hover:text-destructive" />
          </Button>
        </DialogTrigger>
        <DialogContent className="w-[80%]">
          <DialogHeader>
            <DialogTitle className="text-2xl text-destructive">
              Delete Product
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this product? This cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          <Field data-disabled className="my-2">
            <Label htmlFor="delete-target-title">Target Product</Label>
            <Input id="delete-target-title" value={productTitle} disabled />
          </Field>

          <DialogFooter className="gap-0 md:gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteExecute}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface SlideItem {
  id: string;
  image: string;
  imageKitPath?: string;
  cococartLink?: string;
  title?: string;
}

//DELETE BANNER
interface DeleteBannerProps {
  className?: string;
  banner: SlideItem;
  onSuccess?: () => void;
}

export function DeleteBanner({
  className = "",
  banner,
  onSuccess,
}: DeleteBannerProps) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      // Deletes image from storage bucket and row from Supabase DB
      const result = await deleteImage(banner.id, banner.image);

      if (result) {
        if (success) success.trigger();
        if (onSuccess) onSuccess();
        setOpen(false);
      } else {
        if (danger) danger.trigger();
      }
    } catch (error) {
      console.error("Delete banner failed:", error);
      if (danger) danger.trigger();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Banner deleted successfully!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert text="Failed to delete banner." isOpen={danger.visible} />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className={className}
            type="button"
          >
            <LuTrash2 className="w-4 h-4 text-destructive/80" />
          </Button>
        </DialogTrigger>

        <DialogContent className="w-[80%] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl text-destructive">
              Delete Banner
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this slide from the carousel?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-0 md:gap-2 mt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isDeleting}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Slide"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

//DELETE CATEGORIES
interface DeleteCategoryProps {
  className?: string;
  category: { id: string | number; title: string; image: string };
  onSuccess?: () => void;
}

export function DeleteCategory({
  className = "",
  category,
  onSuccess,
}: DeleteCategoryProps) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const result = await deleteImage(String(category.id), category.image);

      if (result) {
        if (success) success.trigger();
        if (onSuccess) onSuccess();
        setOpen(false);
      } else {
        if (danger) danger.trigger();
      }
    } catch (error) {
      console.error("Delete category failed:", error);
      if (danger) danger.trigger();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Category deleted successfully!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Failed to delete category."
          isOpen={danger.visible}
        />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className={className}
            type="button"
          >
            <LuTrash2 className="w-4 h-4 text-destructive/80 group-hover:text-destructive" />
          </Button>
        </DialogTrigger>

        <DialogContent className="w-[80%] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl text-destructive">
              Delete Category
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this category? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>

          <Field data-disabled className="my-2">
            <Label htmlFor="target-category-title">Target Category</Label>
            <Input id="target-category-title" value={category.title} disabled />
          </Field>

          <DialogFooter className="gap-0 md:gap-2 mt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isDeleting}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
