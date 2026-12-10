import { useEffect, useRef, useState } from "react"
import { FileText } from "lucide-react"
import { pdfjs } from "@/lib/pdf"
import { loadPresentation } from "@/lib/presentations"
import type { Presentation } from "@/lib/presentations"

// Serialize PDF decoding to avoid loading several large documents at once.
let queue = Promise.resolve()

export function LibraryThumbnail({ item }: { item: Presentation }) {
    const container = useRef<HTMLDivElement>(null)
    const canvas = useRef<HTMLCanvasElement>(null)
    const [ready, setReady] = useState(false)
    useEffect(() => {
        let cancelled = false
        let scheduled = false
        const element = container.current
        const target = canvas.current
        if (!element || !target) return
        const observer = new IntersectionObserver(entries => {
            if (scheduled || !entries.some(entry => entry.isIntersecting)) return
            scheduled = true
            observer.disconnect()
            queue = queue.catch(() => undefined).then(async () => {
                if (cancelled) return
                const file = await loadPresentation(item)
                if (cancelled) return
                const task = pdfjs.getDocument({ data: await file.arrayBuffer() })
                try {
                    const pdf = await task.promise
                    if (cancelled) return
                    const page = await pdf.getPage(1)
                    const original = page.getViewport({ scale: 1 })
                    const viewport = page.getViewport({ scale: Math.min(640 / original.width, 360 / original.height) })
                    target.width = Math.ceil(viewport.width)
                    target.height = Math.ceil(viewport.height)
                    const context = target.getContext("2d")
                    if (!context || cancelled) return
                    await page.render({ canvas: target, canvasContext: context, viewport }).promise
                    if (!cancelled) setReady(true)
                } finally {
                    await task.destroy()
                }
            }).catch(() => { /* Keep the document placeholder when previewing fails. */ })
        })
        observer.observe(element)
        return () => { cancelled = true; observer.disconnect() }
    }, [item])
    return <div ref={container} className="flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
        {!ready && <FileText aria-label="資料のプレビュー" className="size-10 text-neutral-400" />}
        <canvas ref={canvas} role="img" aria-label={`${item.title} の1ページ目`} className={ready ? "max-h-full max-w-full object-contain" : "hidden"} />
    </div>
}

