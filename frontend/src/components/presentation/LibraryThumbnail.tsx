import { useEffect, useRef, useState } from "react"
import { FileText } from "lucide-react"
import { pdfjs } from "@/lib/pdf"
import { loadPresentation } from "@/lib/presentations"
import type { Presentation } from "@/lib/presentations"
import { renderThumbnail } from "@/lib/renderThumbnail"

// Serialize PDF decoding to avoid loading several large documents at once.
let queue = Promise.resolve()

export function LibraryThumbnail({ item }: { item: Presentation }) {
    const container = useRef<HTMLDivElement>(null)
    const canvas = useRef<HTMLCanvasElement>(null)
    const [ready, setReady] = useState(false)
    useEffect(() => {
        const controller = new AbortController()
        let scheduled = false
        const element = container.current
        const target = canvas.current
        if (!element || !target) return
        const observer = new IntersectionObserver(entries => {
            if (scheduled || !entries.some(entry => entry.isIntersecting)) return
            scheduled = true
            observer.disconnect()
            queue = queue.catch(() => undefined).then(async () => {
                const rendered = await renderThumbnail(
                    target,
                    async () => (await loadPresentation(item, controller.signal)).arrayBuffer(),
                    data => pdfjs.getDocument({ data }),
                    controller.signal,
                )
                if (rendered && !controller.signal.aborted) setReady(true)
            }).catch(() => { /* Keep the document placeholder when previewing fails. */ })
        })
        observer.observe(element)
        return () => { controller.abort(); observer.disconnect() }
    }, [item])
    return <div ref={container} className="flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
        {!ready && <FileText aria-label="資料のプレビュー" className="size-10 text-neutral-400" />}
        <canvas ref={canvas} role="img" aria-label={`${item.title} の1ページ目`} className={ready ? "max-h-full max-w-full object-contain" : "hidden"} />
    </div>
}
