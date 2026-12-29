import type { ComponentProps } from "react"
import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"

/** Magic UI Interactive Hover Button; sayfa açtığı için düğme değil bağlantıdır. */
export function InteractiveHoverLink({
  children,
  className,
  ...props
}: ComponentProps<"a">) {
  return (
    <a
      className={cn(
        "group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full bg-primary px-6 text-center font-semibold text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-energy focus-visible:ring-offset-2",
        className
      )}
      {...props}
    >
      <span className="flex items-center justify-center gap-2.5">
        <span className="size-2 rounded-full bg-energy transition-transform duration-500 group-hover:scale-[100.8] motion-reduce:transition-none" />
        <span className="inline-block transition-all duration-300 group-hover:translate-x-12 group-hover:opacity-0 motion-reduce:transition-none">
          {children}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 z-10 flex translate-x-12 items-center justify-center gap-2 text-energy-foreground opacity-0 transition-all duration-300 select-none group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none"
      >
        {children}
        <ArrowRight className="size-4" />
      </span>
    </a>
  )
}
