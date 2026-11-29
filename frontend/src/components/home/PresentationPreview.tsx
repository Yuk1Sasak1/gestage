
import {
  Hand,
  Mic,
  ChevronLeft,
  ChevronRight,
  Maximize,
} from "lucide-react"

export function PresentationPreview() {
  return (
    <div className="w-full max-w-4xl rounded-2xl border border-neutral-200 bg-neutral-50 p-3 shadow-xl">

      <div className="flex items-center gap-2 px-2 pb-3">
        <div className="size-2 rounded-full bg-neutral-300" />
        <div className="size-2 rounded-full bg-neutral-300" />
        <div className="size-2 rounded-full bg-neutral-300" />

        <span className="ml-auto text-xs text-neutral-400">
          gestage / presentation
        </span>
      </div>

      <div className="relative flex aspect-video flex-col items-start justify-center overflow-hidden rounded-lg border bg-white px-[8%]">
        <p className="text-[10px] sm:text-xs tracking-widest text-neutral-500">
          THE FUTURE OF PRESENTATIONS
        </p>

        <h2 className="mt-4 text-2xl sm:text-4xl md:text-6xl font-bold tracking-tight">
          Ideas in motion.
        </h2>

        <div className="mt-6 h-1 w-12 bg-black" />

        <div className="absolute left-[65%] top-[65%] size-3 rounded-full bg-red-500 shadow-[0_0_12px_#ef4444]" />
      </div>

      <div className="flex items-center justify-between px-2 pt-4 text-neutral-500">
        <div className="flex items-center gap-4">
          <Hand className="size-4" />
          <Mic className="size-4" />
        </div>

        <div className="flex items-center gap-3">
          <ChevronLeft className="size-4" />
          <span className="text-xs">01 / 12</span>
          <ChevronRight className="size-4" />
        </div>

        <Maximize className="size-4" />
      </div>

    </div>
  )
}
