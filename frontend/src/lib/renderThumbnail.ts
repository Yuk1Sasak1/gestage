import type { PDFDocumentLoadingTask, RenderTask } from "pdfjs-dist"

export async function renderThumbnail(
    canvas: HTMLCanvasElement,
    load: () => Promise<ArrayBuffer>,
    createDocument: (data: ArrayBuffer) => PDFDocumentLoadingTask,
    signal: AbortSignal,
): Promise<boolean> {
    if (signal.aborted) return false
    const data = await load()
    if (signal.aborted) return false
    const task = createDocument(data)
    let render: RenderTask | undefined
    let destruction: Promise<void> | undefined
    const destroy = () => destruction ??= task.destroy()
    const abort = () => {
        render?.cancel()
        void destroy().catch(() => undefined)
    }
    signal.addEventListener("abort", abort, { once: true })
    try {
        const pdf = await task.promise
        if (signal.aborted) return false
        const page = await pdf.getPage(1)
        if (signal.aborted) return false
        const original = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({ scale: Math.min(640 / original.width, 360 / original.height) })
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        const context = canvas.getContext("2d")
        if (!context) return false
        render = page.render({ canvas, canvasContext: context, viewport })
        await render.promise
        return !signal.aborted
    } finally {
        signal.removeEventListener("abort", abort)
        await destroy()
    }
}
