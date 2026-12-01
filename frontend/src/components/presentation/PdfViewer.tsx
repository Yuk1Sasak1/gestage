
import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist"
import { Button } from "@/components/ui/button"
import { pdfjs } from "@/lib/pdf"

type PdfViewerProps = {
    file: File
}

export function PdfViewer({ file }: PdfViewerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
    const [pageNumber, setPageNumber] = useState(1)
    const [error, setError] = useState("")

    useEffect(() => {
        let cancelled = false
        let loadingTask: ReturnType<typeof pdfjs.getDocument> | undefined

        const loadPdf = async () => {
            try {
                const buffer = await file.arrayBuffer()

                if (cancelled) return

                loadingTask = pdfjs.getDocument({ data: buffer })

                const document = await loadingTask.promise

                if (!cancelled) {
                    setPdf(document)
                }
            } catch {
                if (!cancelled) {
                    setError("PDFの読み込みに失敗しました。")
                }
            }
        }

        void loadPdf()

        return () => {
            cancelled = true
            void loadingTask?.destroy().catch(console.error)
        }
    }, [file])

    useEffect(() => {
        if (!pdf) return

        let cancelled = false
        let renderTask: RenderTask | undefined

        const renderPage = async () => {
            try {
                const page = await pdf.getPage(pageNumber)

                if (cancelled) return

                const canvas = canvasRef.current
                if (!canvas) return

                const context = canvas.getContext("2d")
                if (!context) return

                const viewport = page.getViewport({ scale: 2 })

                canvas.width = Math.ceil(viewport.width)
                canvas.height = Math.ceil(viewport.height)

                renderTask = page.render({
                    canvas,
                    canvasContext: context,
                    viewport,
                })

                await renderTask.promise
            } catch {
                if (!cancelled) {
                    setError("スライドの表示に失敗しました。")
                }
            }
        }

        void renderPage()

        return () => {
            cancelled = true
            renderTask?.cancel()
        }
    }, [pdf, pageNumber])

    if (error) {
        return (
            <p role="alert" className="p-6 text-center text-red-600">
                {error}
            </p>
        )
    }

    return (
        <div className="w-full">

            {!pdf && (
                <p className="p-10 text-center text-neutral-500">
                    PDFを読み込み中...
                </p>
            )}

            <div className="flex justify-center rounded-xl bg-neutral-100 p-4">
                <canvas
                    ref={canvasRef}
                    className="block h-auto max-w-full shadow-sm"
                />
            </div>

            {pdf && (
                <div className="mt-4 flex items-center justify-center gap-4">
                    <Button
                        variant="outline"
                        size="icon"
                        aria-label="前のページ"
                        disabled={pageNumber <= 1}
                        onClick={() => setPageNumber((prev) => prev - 1)}
                    >
                        <ChevronLeft />
                    </Button>

                    <span className="text-sm tabular-nums">
                        {pageNumber} / {pdf.numPages}
                    </span>

                    <Button
                        variant="outline"
                        size="icon"
                        aria-label="次のページ"
                        disabled={pageNumber >= pdf.numPages}
                        onClick={() => setPageNumber((prev) => prev + 1)}
                    >
                        <ChevronRight />
                    </Button>
                </div>
            )}

        </div>
    )
}
