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
import { LuPlus, LuChevronDown } from "react-icons/lu";
import FileUploadAdmin from "./file-upload";
import { uploadImage } from "../../utils/uploadImage";
import { createFAQs } from "../../utils/uploadNoIMG";
import { SuccessAlert, DangerAlert, WarningAlert } from "./alert";
import { useTimedAlert } from "@/utils/useTimedAlert";
import { Warning } from "@phosphor-icons/react";

// --- CREATE ---
interface CreateProductProps {
  className?: string;
  categories?: string[];
  page: string; // Required prop
  category?: string;
  onCreate?: (newProduct: any) => void;
}

// CARDS, TOYS, AND KPOP PAGES
export function CreateProduct({
  className = "",
  categories = [],
  page,
  category,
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
    const cocolink = formData.get("cococart-link");
    const uploadedFile = files && files.length > 0 ? files[0] : null;
    const cococartLink = "https://www.facebook.com/popshackph"; // temporary
    // Uses the passed category prop if available; otherwise uses dropdown selection
    const categorySelected = category ? category : selectedCategory;
    const link = category ? cococartLink : cocolink;
    if (!uploadedFile) {
      alert("Please select an image file first.");
      return;
    }

    const data = {
      productName: productName as string,
      cocolink: link as string,
      category: categorySelected,
      page: page,
    };

    setIsUploading(true);

    try {
      const response = await uploadImage({
        file: uploadedFile,
        pageDescription: data,
      });

      if (response) {
        console.log("Database creation successful!");
      }

      const localNewProduct = {
        title: productName as string,
        cocolink: link as string,
        categories: categorySelected,
        image: uploadedFile ? URL.createObjectURL(uploadedFile) : "",
        imageKitPath: uploadedFile ? URL.createObjectURL(uploadedFile) : "",
      };

      if (success) {
        success.trigger();
        if (onCreate) {
          onCreate(localNewProduct);
        }
        window.location.reload();
      }
    } catch (error) {
      console.error("Upload failed:", error);
      if (danger) danger.trigger();
    } finally {
      setIsUploading(false);
      setOpen(false);
    }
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
                  placeholder="Enter product name..."
                  disabled={isUploading}
                />
              </Field>

              {!category && (
                <>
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
                            <span>
                              {selectedCategory || "Select a category"}
                            </span>
                            <LuChevronDown className="w-4 h-4 shrink-0" />
                          </button>
                        </DropdownMenuTrigger>

                        {categories && categories.length > 0 && (
                          <DropdownMenuContent className="w-full text-foreground">
                            <DropdownMenuRadioGroup
                              value={selectedCategory}
                              onValueChange={setSelectedCategory}
                            >
                              {categories.map((cat) => (
                                <DropdownMenuRadioItem key={cat} value={cat}>
                                  {cat}
                                </DropdownMenuRadioItem>
                              ))}
                            </DropdownMenuRadioGroup>
                          </DropdownMenuContent>
                        )}
                      </DropdownMenu>
                    </InputGroup>
                  </Field>

                  <Field>
                    <Label htmlFor="cococart-link" className="text-lg">
                      Cococart Link
                    </Label>
                    <Input
                      id="cococart-link"
                      name="cococart-link"
                      placeholder="Enter cococart link..."
                      required={!category}
                      disabled={isUploading}
                    />
                  </Field>
                </>
              )}

              <Field>
                <Label htmlFor="product-image" className="text-lg">
                  Product Image
                </Label>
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

// --- HOME PAGE ---
interface CreateBannerProps {
  category: string;
  page: string; // Required prop
  // onCreate?: (newBanner: any) => void;
}
export function CreateBanner({
  category = "Banner",
  page = "Home",
  // onCreate,
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const success = useTimedAlert();
  const warning = useTimedAlert();
  const danger = useTimedAlert();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const cocolink = formData.get("cococart-link");
    const uploadedFile = files && files.length > 0 ? files[0] : null;

    if (!uploadedFile) {
      <WarningAlert
        text="Please select an image file first."
        isOpen={warning.visible}
      />;
      return;
    }

    const data = {
      cococartlink: cocolink as string,
      category: category,
      page: page,
    };
    const response = await uploadImage({
      file: uploadedFile,
      pageDescription: data,
    });
    if (response) {
      console.log("Database creation successfull!");
    }

    setIsUploading(true);

    try {
      if (success) {
        success.trigger();
        // if (onCreate) {
        //   onCreate(localNewBanner);
        // }
      }
      window.location.reload();
    } catch (error) {
      console.error("Upload failed:", error);
      danger.trigger();
    } finally {
      setIsUploading(false);
      setOpen(false);
    }

    console.log({
      cocolink,
      category: category,
      productImage: uploadedFile,
    });
  };
  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Successfully created banner!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Failed to create banner. Please try again."
          isOpen={danger.visible}
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <form>
          <DialogTrigger asChild>
            <Button variant="outline" className="">
              Create Banner
              <LuPlus />
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[80%]">
            <form onSubmit={handleSubmit} data-testid="create-banner-form">
              <DialogHeader>
                <DialogTitle className="text-2xl">Add Banner</DialogTitle>
                <DialogDescription>Insert image</DialogDescription>
              </DialogHeader>
              <FieldGroup>
                <Field>
                  <Label htmlFor="cococart-link" className="text-lg">
                    Cococart Link
                  </Label>
                  <Input
                    id="cococart-link"
                    name="cococart-link"
                    placeholder="Enter cococart link..."
                    required
                    disabled={isUploading}
                  />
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
            </form>
          </DialogContent>
        </form>
      </Dialog>
    </>
  );
}

export function CreateCategory() {
  const [selectedPage, setSelectedPage] = useState("Cards");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();
  const category = "Category";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const productName = formData.get("category-name");
    const uploadedFile = files && files.length > 0 ? files[0] : null;

    if (!uploadedFile) {
      alert("Please select an image file first.");
      return;
    }

    const data = {
      productName: productName as string,
      category: category,
      page: selectedPage,
    };
    const response = await uploadImage({
      file: uploadedFile,
      pageDescription: data,
    });
    if (response) {
      console.log("Database creation successfull!");
    }
    const localNewProduct = {
      title: productName as string,
      categories: category,
      image: uploadedFile ? URL.createObjectURL(uploadedFile) : "",
      imageKitPath: uploadedFile ? URL.createObjectURL(uploadedFile) : "",
    };

    setIsUploading(true);

    try {
      if (success) {
        success.trigger();
      }
      window.location.reload();
    } catch (error) {
      console.error("Upload failed:", error);
      danger.trigger();
    } finally {
      setIsUploading(false);
      setOpen(false);
    }

    console.log({
      productName,
      category: category,
      productImage: uploadedFile,
    });
  };
  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Successfully created category!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Failed to create category. Please try again."
          isOpen={danger.visible}
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <form>
          <DialogTrigger asChild>
            <Button variant="outline" className="">
              Create Category
              <LuPlus />
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[80%]">
            <form onSubmit={handleSubmit} data-testid="create-category-form">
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
            </form>
          </DialogContent>
        </form>
      </Dialog>
    </>
  );
}
export function CreateStoreSlide({ category = "Store", page = "Home" }) {
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const success = useTimedAlert();
  const warning = useTimedAlert();
  const danger = useTimedAlert();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const cocolink = formData.get("cococart-link");
    const uploadedFile = files && files.length > 0 ? files[0] : null;

    if (!uploadedFile) {
      <WarningAlert
        text="Please select an image file first."
        isOpen={warning.visible}
      />;
      return;
    }

    const data = {
      cococartlink: cocolink as string,
      category: category,
      page: page,
    };
    const response = await uploadImage({
      file: uploadedFile,
      pageDescription: data,
    });
    if (response) {
      console.log("Database creation successfull!");
    }

    setIsUploading(true);

    try {
      if (success) {
        success.trigger();
        // if (onCreate) {
        //   onCreate(localNewBanner);
        // }
      }
      window.location.reload();
    } catch (error) {
      console.error("Upload failed:", error);
      danger.trigger();
    } finally {
      setIsUploading(false);
      setOpen(false);
    }

    console.log({
      cocolink,
      category: category,
      productImage: uploadedFile,
    });
  };
  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Successfully created store slide!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Failed to create store slide. Please try again."
          isOpen={danger.visible}
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <form>
          <DialogTrigger asChild>
            <Button variant="outline" className="">
              Create Store Slide
              <LuPlus />
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[80%]">
            <form onSubmit={handleSubmit} data-testid="create-store-image-form">
              <DialogHeader>
                <DialogTitle className="text-2xl">Add Store Slide</DialogTitle>
                <DialogDescription>Insert store image</DialogDescription>
              </DialogHeader>
              <FieldGroup>
                <Field>
                  <Label htmlFor="store-image" className="text-lg">
                    Store Image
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
            </form>
          </DialogContent>
        </form>
      </Dialog>
    </>
  );
}
interface CreateFAQProps {
  onSuccess?: () => void | Promise<void>;
}
export function CreateFAQ({ onSuccess }: CreateFAQProps) {
  const [open, setOpen] = useState(false);
  const success = useTimedAlert();
  const danger = useTimedAlert();
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const question = formData.get("question") as string;
    const answer = formData.get("answer") as string;

    const formattedData = {
      value: question,
      question: question,
      answer: answer,
    };

    try {
      // 1. Await database insertion
      await createFAQs({ description: formattedData });

      if (success) success.trigger();

      // 2. Refresh parent list without page reload
      if (onSuccess) {
        await onSuccess();
      }
    } catch (error) {
      console.error("Upload failed:", error);
      if (danger) danger.trigger();
    } finally {
      setOpen(false);
    }
  };

  return (
    <>
      {success.show && (
        <SuccessAlert
          text="Successfully created FAQ!"
          isOpen={success.visible}
        />
      )}
      {danger.show && (
        <DangerAlert
          text="Failed to create FAQ. Please try again."
          isOpen={danger.visible}
        />
      )}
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
