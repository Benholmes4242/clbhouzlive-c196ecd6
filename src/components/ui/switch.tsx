
import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

interface SwitchProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root> {
  variant?: 'default' | 'slate';
}

/* Brief 120: variants are compatibility-only. Shared internal geometry wins over
   retained caller layout rules; caller hit areas and behaviour remain local. */
const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  SwitchProps
>(({ className, variant: _variant, ...props }, ref) => (
  <SwitchPrimitives.Root
    className={cn(
      "peer relative inline-flex !h-[26px] !w-11 !p-0 shrink-0 cursor-pointer items-center !rounded-full !border-0 !shadow-none transition-[background-color,opacity] active:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-40 data-[state=unchecked]:bg-[var(--switch-track-off)] data-[state=checked]:bg-[var(--switch-track-on)]",
      className
    )}
    {...props}
    ref={ref}
  >
    <SwitchPrimitives.Thumb
      className={cn(
        "pointer-events-none !absolute !top-[3px] !left-[3px] block !h-5 !w-5 !rounded-full !shadow-none ring-0 transition-transform data-[state=unchecked]:bg-[var(--switch-thumb-off)] data-[state=checked]:bg-[var(--switch-thumb-on)] data-[state=checked]:!translate-x-[18px] data-[state=unchecked]:!translate-x-0"
      )}
    />
  </SwitchPrimitives.Root>
))
Switch.displayName = SwitchPrimitives.Root.displayName

export { Switch }
