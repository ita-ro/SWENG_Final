import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

const SwitchWithIcon = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root> & {
    icon?: React.ElementType;
  }
  >(({ className, icon: Icon, ...props }, ref) => (
    <SwitchPrimitives.Root
      className={cn(
        "peer inline-flex h-4 w-8 lg:h-6 lg:w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
        className
      )}
      {...props}
      ref={ref}
    >
      <SwitchPrimitives.Thumb
        className={cn(
          "relative pointer-events-none block h-5 w-5 md:h-5.5 md:w-5.5 lg:h-6 lg:w-6 rounded-full bg-background shadow-lg ring-0 transition-transform duration-200 data-[state=checked]:translate-x-4 lg:data-[state=checked]:translate-x-5.5 data-[state=unchecked]:-translate-x-1"
        )}
      >
        {Icon && (
          <Icon className="h-4 w-4 lg:md:h-4.5 md:w-4.5 lg:h-5 lg:w-5 text-primary-background absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        )}
      </SwitchPrimitives.Thumb>
    </SwitchPrimitives.Root>
));

SwitchWithIcon.displayName = SwitchPrimitives.Root.displayName;

export { SwitchWithIcon };
