
import { LuLoader } from "react-icons/lu";
import { Skeleton } from "../components/ui/skeleton";

export default function Loading() {
    return (
        <>
            <div className="flex h-screen w-full items-center justify-center">
                <LuLoader className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        </>
  );
}