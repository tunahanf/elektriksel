import type { CSSProperties } from "react"
import { motion, type HTMLMotionProps } from "motion/react"

import { cn } from "@/lib/utils"

interface LineShadowTextProps extends Omit<
  HTMLMotionProps<"span">,
  "children" | "style"
> {
  children: string
  /** The color of the shadow effect. */
  shadowColor?: string
}

/** Magic UI Line Shadow Text. Gölge kopyası ekran okuyucuya okutulmaz ve satırları metinle aynı yerden böler. */
export function LineShadowText({
  children,
  shadowColor = "black",
  className,
  ...props
}: LineShadowTextProps) {
  return (
    <motion.span
      style={{ "--shadow-color": shadowColor } as CSSProperties}
      className={cn(
        "relative z-0 inline-flex justify-center",
        "after:absolute after:top-[0.04em] after:left-[0.04em] after:w-full after:pb-[0.15em] after:content-[attr(data-text)_/_'']",
        "after:bg-[linear-gradient(45deg,transparent_38%,var(--shadow-color)_38%,var(--shadow-color)_62%,transparent_0)]",
        "after:-z-10 after:bg-size-[0.06em_0.06em] after:bg-clip-text after:text-transparent",
        "after:animate-line-shadow motion-reduce:after:animate-none",
        className
      )}
      data-text={children}
      {...props}
    >
      {children}
    </motion.span>
  )
}
