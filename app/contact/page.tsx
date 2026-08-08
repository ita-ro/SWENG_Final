"use client";

import FAQS from "../components/faqs";
import { LuLoader } from "react-icons/lu";
export default function ContactUs() {
  return (
    <>
      <FAQS />
    </>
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
