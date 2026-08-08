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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { LuPlus, LuPen, LuTrash2, LuChevronDown } from "react-icons/lu";
import FileUploadAdmin from "./file-upload";
import { uploadImage } from "../../utils/uploadImage";
import { createFAQs } from "../../utils/uploadNoIMG";
import { SuccessAlert, DangerAlert } from "./alert";
import { useTimedAlert } from "@/utils/useTimedAlert";


// --- CREATE ---
interface CreateProductProps {
  className?: string;
  categories?: string[];
  page: string; // Required prop
  onCreate?: (newProduct: any) => void;
}
export function CreateProduct({
  className = "",
  categories = [""],

  page, // Destructure normally here
  onCreate,
}: CreateProductProps) {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const formData = new FormData(e.currentTarget);
  const productName = formData.get("product-name");
  const uploadedFile = files && files.length > 0 ? files[0] : null;

  if (!uploadedFile) {
    alert("Please select an image file first.");
    return;
  }

  const data = {
    productName: productName as string,
    category: selectedCategory,
    page: page,
  };

  const localNewProduct = {
    title: productName as string,
    categories: selectedCategory,
    image: uploadedFile ? URL.createObjectURL(uploadedFile) : "",
    imageKitPath: uploadedFile ? URL.createObjectURL(uploadedFile) : "",
  };

  setIsUploading(true);

  try {
    if (success) {
      success.trigger();
      if (onCreate) {
        onCreate(localNewProduct);
      }
    }
  } catch (error) {
    console.error("Upload failed:", error);
    danger.trigger();
  } finally {
    setIsUploading(false);
    setOpen(false);
  }

  console.log({
    productName,
    category: selectedCategory,
    productImage: uploadedFile,
  });
};

  return (
    <>
      {success.show && <SuccessAlert text="" isOpen={success.visible} />}
      {danger.show && <DangerAlert text="" isOpen={danger.visible} />}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className={className} type="button">
            Create Product
            <LuPlus />
          </Button>
        </DialogTrigger>

        <DialogContent className="w-[80%]">
          <form onSubmit={handleSubmit} data-testid="create-product-form">
            <DialogHeader>
              <DialogTitle className="text-2xl">Add product</DialogTitle>
              <DialogDescription>insert description</DialogDescription>
            </DialogHeader>

            <FieldGroup className="my-4">
              <Field>
                <Label htmlFor="product-name" className="text-lg">
                  Product Name
                </Label>
                <Input
                  id="product-name"
                  name="product-name"
                  required
                  disabled={isUploading}
                />
              </Field>

              <Field>
                <Label htmlFor="category" className="text-lg">
                  Category
                </Label>
                <InputGroup>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild disabled={isUploading}>
                      <button
                        type="button"
                        className="flex items-center justify-between w-full gap-1 px-3 py-2 text-base transition-colors border rounded-md shadow-sm cursor-pointer border-input bg-accent hover:text-accent-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50"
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
                <Label htmlFor="product-image" className="text-lg">
                  Product Image
                </Label>
                {/* Optional: pass disabled state down to your file uploader block */}
                <FileUploadAdmin value={files} onValueChange={setFiles} />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" type="button" disabled={isUploading}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isUploading}>
                {isUploading ? "Saving changes..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function CreateBanner() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <>
      <Dialog>
        <form>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="absolute top-0 right-0 mt-3.5 mr-3 md:mr-10"
            >
              Create Banner
              <LuPlus />
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[80%]">
            <DialogHeader>
              <DialogTitle className="text-2xl">Add Banner</DialogTitle>
              <DialogDescription>insert description</DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <Label htmlFor="banner-order" className="text-lg">
                  Banner Order
                </Label>
                <Input id="banner-order" name="banner-order" />
              </Field>
              <Field>
                <Label htmlFor="banner-image" className="text-lg">
                  Banner Image
                </Label>
                <FileUploadAdmin value={files} onValueChange={setFiles} />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </form>
      </Dialog>
    </>
  );
}

export function CreateCategory() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <>
      <Dialog>
        <form>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="absolute top-[38.5%] md:top-[33%] lg:top-[40%] right-0 mb-4 mr-3 md:mr-10"
            >
              Create Category
              <LuPlus />
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[80%]">
            <DialogHeader>
              <DialogTitle className="text-2xl">Add Category</DialogTitle>
              <DialogDescription>insert description</DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <Label htmlFor="category-name" className="text-lg">
                  Category Name
                </Label>
                <Input id="category-name" name="category-name" />
              </Field>
              <Field>
                <Label htmlFor="category-icon" className="text-lg">
                  Category Icon
                </Label>
                <FileUploadAdmin value={files} onValueChange={setFiles} />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </form>
      </Dialog>
    </>
  );
}

export function CreateFAQ() {
  const [open, setOpen] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const question = formData.get("question");
    const answer = formData.get("answer");
    try {

      if (success) {
        success.trigger();
      }
    } catch (error) {
      console.error("Upload failed:", error);
      danger.trigger();
    } finally {
      // setIsUploading(false);
      setOpen(false);
    }
    console.log({ question, answer });
    const formattedData = {
      question: question as string,
      answer: answer as string,
    };
    createFAQs({ description: formattedData });
  };

  return (
    <>
      {success.show && <SuccessAlert text="Successfully created FAQ!" isOpen={success.visible} />}
      {danger.show && <DangerAlert text="Failed to create FAQ. Please try again." isOpen={danger.visible} />}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className="absolute top-0 right-0 mt-3.5 mb-4 mr-3 md:mr-10"
          >
            Create FAQ
            <LuPlus />
          </Button>
        </DialogTrigger>

        <DialogContent className="w-[80%]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="text-2xl">Add FAQ</DialogTitle>
              <DialogDescription>insert description</DialogDescription>
            </DialogHeader>

            <FieldGroup>
              <Field>
                <Label htmlFor="question" className="text-lg">
                  Question
                </Label>
                <Input id="question" name="question" />
              </Field>
              <Field>
                <Label htmlFor="answer" className="text-lg">
                  Answer
                </Label>
                <InputGroup>
                  <InputGroupTextarea id="answer" name="answer" />
                </InputGroup>
              </Field>
            </FieldGroup>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" type="button">
                  Cancel
                </Button>
              </DialogClose>
              {/* This button will now correctly trigger the form's onSubmit */}
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

// --- UPDATE ---

interface FAQ {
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
  const [question, setQuestion] = useState(faq.question);
  const [answer, setAnswer] = useState(faq.answer);
  const [open, setOpen] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();

  useEffect(() => {
    setQuestion(faq.question);
    setAnswer(faq.answer);
  }, [faq]);

  // Handle form submission
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // Prevent default form submission
    onSubmit({ value: faq.value, question, answer }); // Pass updated FAQ to parent
    try {
      if (success) {
        success.trigger();
      }
    } catch (error) {
      console.error("Update failed:", error);
      danger.trigger();
    } finally {
      // FIX: Reset isUploading in all scenarios
      // setIsUploading(false);
      setOpen(false);
    }
  };

  return (
    <>
      {success.show && <SuccessAlert text="Successfully updated FAQ!" isOpen={success.visible} />}
      {danger.show && <DangerAlert text="Failed to update FAQ. Please try again." isOpen={danger.visible} />}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className={className}>
            <LuPen />
          </Button>
        </DialogTrigger>
        <form onSubmit={handleSubmit}>
          <DialogContent className="w-[80%]">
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
                  value={question}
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
                    value={answer}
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
          </DialogContent>
        </form>
      </Dialog>
    </>
  );
}

interface ProductItem {
  title: string;
  imageKitPath: string;
  categories: string;
}

interface UpdateProductProps {
  className?: string;
  product: ProductItem;
  categories: string[];
  onSubmit: (updatedProduct: ProductItem) => void;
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

  // Sync state if product shifts behind the scenes
  useEffect(() => {
    setProductName(product.title);
    setSelectedCategory(product.categories);
    setFiles([]);
  }, [product]);

  const handleUpdateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // const uploadedFile = files[0] || null;
    // onSubmit({
    //   title: productName,
    //   categories: selectedCategory,
    //   image: uploadedFile ? URL.createObjectURL(uploadedFile) : product.image,
    //   imageKitPath: uploadedFile
    //     ? URL.createObjectURL(uploadedFile)
    //     : product.imageKitPath,
    // });
    // setOpen(false);
  };

  return (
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
                        <DropdownMenuRadioItem key={category} value={category}>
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
  );
}

interface DeleteFAQProps {
  className: string;
  faqQuestion: string;
  onDelete: (question: string) => void;
}

// --- DELETE ---
export function DeleteFAQ({
  className = "",
  faqQuestion,
  onDelete,
}: DeleteFAQProps) {
  const [open, setOpen] = useState(false);

  // Handle deletion
  const handleDelete = () => {
    onDelete(faqQuestion);
    setOpen(false);
  };
  return (
    <>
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
            <Input value={faqQuestion} disabled />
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

interface DeleteProductProps {
  className: string;
  productTitle: string;
  onDelete: (id: string) => void;
}

export function DeleteProduct({
  className = "",
  productTitle,
  onDelete,
}: DeleteProductProps) {
  const [open, setOpen] = useState(false);

  const handleDeleteExecute = () => {
    onDelete(productTitle);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className={className}
          type="button"
        >
          <LuTrash2 className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[80%]">
        <DialogHeader>
          <DialogTitle className="text-2xl text-destructive">
            Delete Product
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this product? This cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <Field data-disabled className="my-2">
          <Label htmlFor="delete-target-title">Target Product</Label>
          <Input id="delete-target-title" value={productTitle} disabled />
        </Field>

        <DialogFooter className="gap-2 sm:gap-0">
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
  );
}
