"use client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useState, useEffect } from "react";
import { CreateFAQ } from "./create-dialog";
import { UpdateFAQ } from "./update-dialog";
import { DeleteFAQ } from "./delete-dialog";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { getUser } from "../../utils/userAuthentication";
import Link from "next/link";
import {
  FaEnvelope,
  FaFacebookSquare,
  FaInstagram,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { LuLoader } from "react-icons/lu";

import {
  getAllFaqs,
  updateFAQS,
  deleteFaqs,
  createFAQs,
} from "@/utils/uploadNoIMG";
import { SuccessAlert, DangerAlert } from "./alert";

interface FAQ {
  id: number;
  value: string;
  question: string;
  answer: string;
}

export default function FAQS() {
  const [activeFAQs, setActiveFAQs] = useState<any[]>([]);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const loadData = async () => {
    setLoading(true);
    const data = await getAllFaqs();
    if (data) {
      setActiveFAQs(data);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateFAQ = async (updatedFAQ: FAQ) => {
    console.log("The updated faqs: ", updatedFAQ);

    // Pass updatedFAQ.id directly to updateFAQS
    const response = await updateFAQS({
      description: updatedFAQ,
      id: updatedFAQ.id,
    });
    if (response) {
      console.log("Updated successfully!");
      await loadData();
    }
  };

  const handleDeleteFAQ = async (id: number) => {
    console.log(id);
    const response = await deleteFaqs(id);
    if (response) {
      console.log("Deleted successfully!");
      await loadData();
    }
  };
  const { user } = getUser();
  return loading ? (
    <LoadingScreen message="Fetching data..." />
  ) : (
    <div className="relative flex-1 w-full min-w-0 pt-10 lg:pt-0">
      {/* 1. Integrated CreateFAQ component passing loadData as onSuccess callback */}
      {user && <CreateFAQ onSuccess={loadData} />}

      <div className="flex flex-col items-center px-4 mt-6 text-center">
        <h2 className="mb-3 font-serif text-2xl font-black text-foreground md:text-3xl dark:text-zinc-300">
          We would like to hear from you! Send us a message!
        </h2>
        <div className="flex flex-col gap-1 mb-5 font-serif font-medium sm:flex-row sm:gap-2 text-foreground dark:text-zinc-300">
          <Link
            href="mailto:popshackiloilo@gmail.com"
            className="flex items-center gap-2"
          >
            <FaEnvelope
              className="transition-opacity hover:opacity-70"
              size={26}
            />
            <span>popshack@gmail.com</span>
          </Link>
          <Link
            href="https://facebook.com/popshackph"
            target="_blank"
            className="flex items-center gap-2"
          >
            <FaFacebookSquare
              className="transition-opacity hover:opacity-70"
              size={26}
            />
            <span>facebook.com/popshack</span>
          </Link>
          <Link
            href="https://instagram.com/popshack.ph"
            target="_blank"
            className="flex items-center gap-2"
          >
            <FaInstagram
              className="transition-opacity hover:opacity-70"
              size={26}
            />
            <span>instagram.com/popshack</span>
          </Link>
        </div>
      </div>

      <Card className="w-full border-none rounded-none bg-pink/50 dark:bg-blue/50">
        <CardTitle className="flex flex-col items-center text-center">
          <h1 className="mb-5 text-5xl font-bold title lg:text-7xl text-darkblue dark:text-white">
            Frequently Asked Questions
          </h1>
        </CardTitle>

        <CardContent className="p-6 text-background md:p-4">
          <Accordion type="single" collapsible className="w-full">
            <div className="grid items-start w-full grid-cols-1 gap-6 md:grid-cols-3 md:gap-12">
              {activeFAQs.map((faq) => (
                <AccordionItem
                  key={faq.id ?? faq.question}
                  value={String(faq.id ?? faq.question)}
                  className="p-4 border-white rounded-lg shadow-sm dark:border-black bg-blue dark:bg-pink/80 md:shadow-none"
                >
                  {user && (
                    <div className="flex justify-end gap-2 mb-2">
                      <UpdateFAQ
                        className="text-white border-none dark:text-darkblue bg-input/20 dark:bg-input/80 hover:text-darkblue hover:bg-pink hover:dark:text-white hover:dark:bg-blue"
                        faq={faq}
                        onSubmit={handleUpdateFAQ}
                      />
                      <DeleteFAQ
                        className="border-none text-destructive dark:text-destructive bg-input/20 dark:bg-input/80 hover:text-white hover:bg-destructive hover:dark:text-white hover:dark:bg-destructive"
                        faq={faq}
                        onDelete={() => handleDeleteFAQ(faq.id)}
                      />
                    </div>
                  )}
                  <AccordionTrigger className="text-xl md:text-2xl text-left [&>svg]:text-background! dark:[&>svg]:text-black">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-base md:text-lg">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </div>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
function LoadingScreen({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md transition-all">
      <div className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-card border border-border/50 shadow-xl">
        <LuLoader className="w-10 h-10 animate-spin text-pink dark:text-blue" />
        <p className="text-sm font-semibold tracking-wide text-muted-foreground animate-pulse">
          {message}
        </p>
      </div>
    </div>
  );
}
// // 2. Updated CreateFAQ component receiving onSuccess prop
// export function CreateFAQ({
//   onSuccess,
// }: {
//   onSuccess?: () => void | Promise<void>;
// }) {
//   const [open, setOpen] = useState(false);

//   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const formData = new FormData(e.currentTarget);
//     const question = formData.get("question") as string;
//     const answer = formData.get("answer") as string;

//     const formattedData = {
//       value: question,
//       question: question,
//       answer: answer,
//     };

//     try {
//       // Create FAQ in database
//       await createFAQs({ description: formattedData });

//       // Call loadData() to refresh list immediately
//       if (onSuccess) {
//         await onSuccess();
//       }
//     } catch (error) {
//       console.error("Upload failed:", error);
//     } finally {
//       setOpen(false);
//     }
//   };

//   return (

//     <Dialog open={open} onOpenChange={setOpen}>
//       <DialogTrigger asChild>
//         <Button
//           variant="outline"
//           className="absolute top-0 right-0 mt-3.5 mb-4 mr-3 md:mr-10 z-10"
//         >
//           Create FAQ
//           <LuPlus className="ml-1" />
//         </Button>
//       </DialogTrigger>

//       <DialogContent className="w-[80%] max-w-lg">
//         <form onSubmit={handleSubmit}>
//           <DialogHeader>
//             <DialogTitle className="text-2xl">Add FAQ</DialogTitle>
//             <DialogDescription>
//               Enter a question and answer to create a new FAQ.
//             </DialogDescription>
//           </DialogHeader>

//           <div className="flex flex-col gap-4 my-4">
//             <div className="flex flex-col gap-2">
//               <label htmlFor="question" className="text-lg font-medium">
//                 Question
//               </label>
//               <input
//                 id="question"
//                 name="question"
//                 required
//                 className="p-2 border rounded-md dark:bg-zinc-800 dark:border-zinc-700"
//               />
//             </div>
//             <div className="flex flex-col gap-2">
//               <label htmlFor="answer" className="text-lg font-medium">
//                 Answer
//               </label>
//               <textarea
//                 id="answer"
//                 name="answer"
//                 rows={4}
//                 required
//                 className="p-2 border rounded-md dark:bg-zinc-800 dark:border-zinc-700"
//               />
//             </div>
//           </div>

//           <DialogFooter>
//             <DialogClose asChild>
//               <Button variant="outline" type="button">
//                 Cancel
//               </Button>
//             </DialogClose>
//             <Button type="submit">Save changes</Button>
//           </DialogFooter>
//         </form>
//       </DialogContent>
//     </Dialog>
//   );
// }
