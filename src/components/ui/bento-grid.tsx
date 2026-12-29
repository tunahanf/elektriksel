import type { ComponentPropsWithoutRef, ReactNode } from "react"
import BorderGlow from "@/components/BorderGlow"
import { cn } from "@/lib/utils"

/** Magic UI Bento Grid düzeni; kart yüzeyi React Bits Border Glow. */
function BentoGrid({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("grid w-full gap-4 lg:auto-rows-[minmax(28rem,auto)] lg:grid-cols-5", className)} {...props} />
}

interface BentoCardProps {
  name: string
  description: string
  tone?: "light" | "dark"
  className?: string
  children: ReactNode
}

const TONES = {
  light: { background: "#ffffff", glow: "42 95 55", text: "text-foreground", muted: "text-muted-foreground" },
  dark: { background: "#14284f", glow: "42 95 65", text: "text-white", muted: "text-white/75" },
} as const
const GLOW_COLORS = ["#fcbf14", "#3987e5", "#7db8ff"]

function BentoCard({ name, description, tone = "light", className, children }: BentoCardProps) {
  const look = TONES[tone]
  return (
    <BorderGlow
      backgroundColor={look.background}
      glowColor={look.glow}
      colors={GLOW_COLORS}
      borderRadius={24}
      glowRadius={28}
      glowIntensity={0.7}
      fillOpacity={0.25}
      className={cn("h-full", look.text, className)}
    >
      <div className="p-6 pb-0 sm:p-8 sm:pb-0">
        <h3 className="text-2xl font-semibold tracking-tight text-balance">{name}</h3>
        <p className={cn("mt-2 max-w-md leading-relaxed text-pretty", look.muted)}>{description}</p>
      </div>
      <div className="flex flex-1 flex-col justify-end p-6 sm:p-8">{children}</div>
    </BorderGlow>
  )
}

export { BentoCard, BentoGrid }
