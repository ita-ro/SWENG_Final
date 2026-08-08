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
import { useState, useEffect } from "react";
import { Field, FieldGroup } from "@/components/ui/field";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupTextarea } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { LuPen, LuChevronDown } from "react-icons/lu";
import FileUploadAdmin from "./file-upload";
import { uploadImage, updateImage, deleteImage } from "../../utils/uploadImage";
import { createFAQs } from "../../utils/uploadNoIMG";
import { SuccessAlert, DangerAlert } from "./alert";
import { useTimedAlert } from "@/utils/useTimedAlert";
import { StringValidation } from "zod/v3";

// --- UPDATE ---
interface ProductItem {
  id: string;
  title: string;
  image?: string;
  imageKitPath: string;
  categories?: string;
}

// UPDATE/EDIT PRODUCT
interface UpdateProductProps {
  className?: string;
  product: ProductItem;
  categories?: string[];
  onSubmit: (updatedProduct: ProductItem, file: File | null) => void;
}

export function UpdateProduct({
  className = "",
  product,
  categories = [""],
  onSubmit,
}: UpdateProductProps) {
  const [selectedCategory, setSelectedCategory] = useState(product.categories);
  const [productName, setProductName] = useState(product.title);
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();

  // Sync state if product shifts behind the scenes
  useEffect(() => {
    setProductName(product.title);
    setSelectedCategory(product.categories);
    setFiles([]);
  }, [product]);

  const handleUpdateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const uploadedFile = files[0] || null;

    onSubmit(
      {
        id: product.id,
        title: productName,
        categories: selectedCategory,
        image: product.image,
        imageKitPath: uploadedFile
          ? URL.createObjectURL(uploadedFile)
          : product.imageKitPath,
      },
      uploadedFile,
    );

    try {
      if (success) {
        success.trigger();
      }
    } catch (error) {
      console.error("Update failed:", error);
      danger.trigger();
    } finally {
      setOpen(false);
    }
  };

  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Successfully updated product!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Failed to update product. Please try again."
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
            <LuPen className="w-4 h-4 text-muted-foreground" />
          </Button>
        </DialogTrigger>

        <DialogContent className="w-[80%]">
          <form onSubmit={handleUpdateSubmit}>
            <DialogHeader>
              <DialogTitle className="text-2xl">Edit Product</DialogTitle>
              <DialogDescription>
                Modify product details or replace the current asset.
              </DialogDescription>
            </DialogHeader>

            <FieldGroup className="my-4">
              <Field>
                <Label htmlFor="edit-product-name" className="text-lg">
                  Product Name
                </Label>
                <Input
                  id="edit-product-name"
                  name="product-name"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  required
                />
              </Field>

              <Field>
                <Label htmlFor="edit-category" className="text-lg">
                  Category
                </Label>
                <InputGroup>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center justify-between w-full gap-1 px-3 py-2 text-base transition-colors border rounded-md shadow-sm cursor-pointer border-input bg-accent hover:text-accent-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      >
                        <span>{selectedCategory || "Select a category"}</span>
                        <LuChevronDown className="w-4 h-4 shrink-0" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full text-foreground">
                      <DropdownMenuRadioGroup
                        value={selectedCategory}
                        onValueChange={setSelectedCategory}
                      >
                        {categories.map((category) => (
                          <DropdownMenuRadioItem
                            key={category}
                            value={category}
                          >
                            {category}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </InputGroup>
              </Field>

              <Field>
                <Label htmlFor="edit-product-image" className="text-lg">
                  Product Image
                </Label>
                <FileUploadAdmin value={files} onValueChange={setFiles} />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" type="button">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Update/Edit FAQ
interface FAQ {
  id: number;
  value: string;
  question: string;
  answer: string;
}

interface UpdateFAQProps {
  className?: string;
  faq: FAQ;
  onSubmit: (updatedFAQ: FAQ) => void;
}

export function UpdateFAQ({ className = "", faq, onSubmit }: UpdateFAQProps) {
  const [question, setQuestion] = useState(faq?.question ?? "");
  const [answer, setAnswer] = useState(faq?.answer ?? "");
  const [open, setOpen] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();

  useEffect(() => {
    setQuestion(faq?.question ?? "");
    setAnswer(faq?.answer ?? "");
  }, [faq]);

  // Handle form submission
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // Prevent default form submission
    onSubmit({ id: faq.id, value: faq.value, question, answer }); // Pass updated FAQ to parent
    try {
      if (success) {
        success.trigger();
      }
    } catch (error) {
      console.error("Update failed:", error);
      danger.trigger();
    } finally {
      setOpen(false);
    }
  };

  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Successfully updated FAQ!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Failed to update FAQ. Please try again."
          isOpen={danger.visible}
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className={className}>
            <LuPen />
          </Button>
        </DialogTrigger>
        <DialogContent className="w-[80%]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="text-2xl">Edit FAQ</DialogTitle>
              <DialogDescription>insert description</DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <Label htmlFor="question" className="text-lg">
                  Question
                </Label>
                <Input
                  id="question"
                  name="question"
                  value={question ?? ""} // never undefined
                  onChange={(e) => setQuestion(e.currentTarget.value)}
                />
              </Field>
              <Field>
                <Label htmlFor="answer" className="text-lg">
                  Answer
                </Label>
                <InputGroup>
                  <InputGroupTextarea
                    id="answer"
                    name="answer"
                    value={answer ?? ""} // never undefined
                    onChange={(e) => setAnswer(e.currentTarget.value)}
                  />
                </InputGroup>
              </Field>
            </FieldGroup>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

//UPDATE BANNERS
interface SlideItem {
  id: string;
  image: string;
  imageKitPath?: string;
  cococartLink?: string;
  title?: string;
}

interface UpdateBannerProps {
  className?: string;
  banner: SlideItem;
  onSuccess?: () => void;
}

export function UpdateBanner({
  className = "",
  banner,
  onSuccess,
}: UpdateBannerProps) {
  const [cocolink, setCocolink] = useState(banner.cococartLink || "");
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();

  useEffect(() => {
    setCocolink(banner.cococartLink || "");
    setFiles([]);
  }, [banner]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUpdating(true);

    const uploadedFile = files.length > 0 ? files[0] : null;

    try {
      const response = await updateImage({
        id: banner.id,
        pageDescription: {
          category: "Store",
          page: "Home",
          cococartlink: cocolink,
        },
        file: uploadedFile,
        oldImageUrl: banner.image,
      });

      if (response) {
        if (success) success.trigger();
        if (onSuccess) onSuccess();
        setOpen(false);
      } else {
        if (danger) danger.trigger();
      }
    } catch (error) {
      console.error("Update banner failed:", error);
      if (danger) danger.trigger();
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Banner updated successfully!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert text="Failed to update banner." isOpen={danger.visible} />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className={className}
            type="button"
          >
            <LuPen className="w-4 h-4" />
          </Button>
        </DialogTrigger>

        <DialogContent className="w-[80%] max-w-lg">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="text-2xl">Edit Banner</DialogTitle>
              <DialogDescription>
                Update the Cococart redirect link or replace the banner image.
              </DialogDescription>
            </DialogHeader>

            <FieldGroup className="my-4">
              <Field>
                <Label htmlFor="cococart-link" className="text-lg">
                  Cococart Link
                </Label>
                <Input
                  id="cococart-link"
                  name="cococart-link"
                  value={cocolink}
                  onChange={(e) => setCocolink(e.target.value)}
                  placeholder="Enter link..."
                  disabled={isUpdating}
                />
              </Field>

              <Field>
                <Label className="text-lg">Banner Image</Label>
                <FileUploadAdmin value={files} onValueChange={setFiles} />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" type="button" disabled={isUpdating}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

//UPDATE CATEGORYIES
interface CategoryItem {
  id: string | number;
  title: string;
  image: string;
  imageKitPath?: string;
  page?: string;
}

interface UpdateCategoryProps {
  className?: string;
  category: CategoryItem;
  onSuccess?: () => void;
}

export function UpdateCategory({
  className = "",
  category,
  onSuccess,
}: UpdateCategoryProps) {
  const [selectedPage, setSelectedPage] = useState(category.page || "Cards");
  const [categoryName, setCategoryName] = useState(category.title);
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const success = useTimedAlert();
  const danger = useTimedAlert();

  useEffect(() => {
    setCategoryName(category.title);
    setSelectedPage(category.page || "Cards");
    setFiles([]);
  }, [category]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUpdating(true);

    const uploadedFile = files.length > 0 ? files[0] : null;

    try {
      const response = await updateImage({
        id: String(category.id),
        pageDescription: {
          productName: categoryName,
          category: "Category",
          page: selectedPage,
        },
        file: uploadedFile,
        oldImageUrl: category.image,
      });

      if (response) {
        if (success) success.trigger();
        if (onSuccess) onSuccess();
        setOpen(false);
      } else {
        if (danger) danger.trigger();
      }
    } catch (error) {
      console.error("Update category failed:", error);
      if (danger) danger.trigger();
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Category updated successfully!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Failed to update category."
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
            <LuPen className="w-4 h-4 text-muted-foreground" />
          </Button>
        </DialogTrigger>

        <DialogContent className="w-[80%] max-w-lg">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="text-2xl">Edit Category</DialogTitle>
              <DialogDescription>
                Modify category name, section, or replace icon.
              </DialogDescription>
            </DialogHeader>

            <FieldGroup className="my-4">
              <Field>
                <Label htmlFor="category-title" className="text-lg">
                  Category Name
                </Label>
                <Input
                  id="category-title"
                  name="category-title"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  required
                  disabled={isUpdating}
                />
              </Field>
              <Field>
                <Label className="text-lg">Section</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      type="button"
                      className="w-full justify-between"
                    >
                      {selectedPage} <LuChevronDown className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-full">
                    <DropdownMenuRadioGroup
                      value={selectedPage}
                      onValueChange={setSelectedPage}
                    >
                      <DropdownMenuRadioItem value="Cards">
                        Cards
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="Kpop">
                        K-Pop
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="Toys">
                        Toys
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Field>
              <Field>
                <Label className="text-lg">Category Icon</Label>
                <FileUploadAdmin value={files} onValueChange={setFiles} />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" type="button" disabled={isUpdating}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
