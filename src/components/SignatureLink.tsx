import { cn } from '@/lib/utils'

const GITHUB_URL = 'https://github.com/tunahanf'

/** Önden görünen yuvarlak çerçeveli gözlük. */
function GlassesIcon() {
  return (
    <svg aria-hidden viewBox="0 0 32 16" className="h-4.5 w-9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8.5" cy="8" r="5.5" />
      <circle cx="23.5" cy="8" r="5.5" />
      <path d="M14 7.2c1.1-1.1 2.9-1.1 4 0M3.1 6.8 1 5.8M28.9 6.8 31 5.8" />
    </svg>
  )
}

/** Alt bilgideki imza. Rengini bulunduğu zeminden alır. */
export function SignatureLink({ className }: { className?: string }) {
  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Geliştiricinin GitHub Profili (Yeni Sekmede Açılır)"
      title="GitHub Profili"
      className={cn(
        '-m-2.5 inline-flex size-11 shrink-0 items-center justify-center rounded-md opacity-70 transition-opacity outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-current',
        className
      )}
    >
      <GlassesIcon />
    </a>
  )
}
