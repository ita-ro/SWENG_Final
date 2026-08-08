"use client";

import { Button } from "@/components/ui/button";

export default function ShopNowButton() {
  return (
    <div className = "flex justify-center py-5"> 
      <Button asChild variant="default" className="px-9 py-5 rounded-full bg-blue/80 dark:bg-pink/70 font-bold text-[20px]">
      <a
        href="" //insert cococart link
        target="_blank"
      >
        SHOP NOW!
      </a>
      </Button>
    </div>
    
  );
}