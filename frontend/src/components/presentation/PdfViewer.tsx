
import { useEffect, useRef, useState, useCallback } from "react"
import { ChevronLeft, ChevronRight, Maximize, Minimize } from "lucide-react"
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist"
import { Button } from "@/components/ui/button"
import { pdfjs } from "@/lib/pdf"

type PdfViewerProps = {
    file: File
}

export function PdfViewer({ file }: PdfViewerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const viewerRef = useRef<HTMLDivElement>(null)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
    const [pageNumber, setPageNumber] = useState(1)
    const [error, setError] = useState("")

    const toggleFullscreen = useCallback(async () => {
        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen()
            } else {
                await viewerRef.current?.requestFullscreen()
            }
        } catch (error) {
            console.error("全画面表示の切り替えに失敗しました", error)
        }
    }, [])
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(
                document.fullscreenElement === viewerRef.current &&
                viewerRef.current !== null
            )
        }



        document.addEventListener(
            "fullscreenchange",
            handleFullscreenChange
        )

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange
            )
        }
    }, [])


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

    useEffect(() => {
        if (!pdf) return

        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target

            if (
                target instanceof HTMLElement &&
                (target.closest("input, textarea, select") ||
                    target.isContentEditable)
            ) {
                return
            }

            if (e.ctrlKey || e.altKey || e.metaKey) return

            if (
                e.code === "Space" &&
                target instanceof HTMLElement &&
                target.closest("button, a")
            ) {
                return
            }

            switch (e.key) {
                case "ArrowRight":
                case " ":
                    e.preventDefault()
                    setPageNumber((prev) =>
                        Math.min(prev + 1, pdf.numPages)
                    )
                    break

                case "ArrowLeft":
                    e.preventDefault()
                    setPageNumber((prev) =>
                        Math.max(prev - 1, 1)
                    )
                    break

                case "Home":
                    e.preventDefault()
                    setPageNumber(1)
                    break

                case "End":
                    e.preventDefault()
                    setPageNumber(pdf.numPages)
                    break

                case "f":
                case "F":
                    if (e.repeat) return
                    e.preventDefault()
                    void toggleFullscreen()
                    break
            }
        }

        window.addEventListener("keydown", handleKeyDown)

        return () => {
            window.removeEventListener("keydown", handleKeyDown)
        }
    }, [pdf, toggleFullscreen])

    if (error) {
        return (
            <p role="alert" className="p-6 text-center text-red-600">
                {error}
            </p>
        )
    }

    return (

        <div
            ref={viewerRef}
            className={
                isFullscreen
                    ? "flex h-screen w-full flex-col bg-black p-2 text-white"
                    : "w-full"
            }
        >

            {!pdf && (
                <p className="p-10 text-center text-neutral-500">
                    PDFを読み込み中...
                </p>
            )}


            <div className={
                isFullscreen
                    ? "flex min-h-0 flex-1 items-center justify-center overflow-hidden"
                    : "flex justify-center rounded-xl bg-neutral-100 p-4"
            }>
                <canvas
                    ref={canvasRef}
                    className={
                        isFullscreen
                            ? "block max-h-full max-w-full object-contain"
                            : "block h-auto max-w-full shadow-sm"
                    }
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

                    <Button
                        variant="outline"
                        size="icon"
                        aria-label={isFullscreen ? "全画面表示を終了" : "全画面表示"}
                        onClick={toggleFullscreen}
                    >
                        {isFullscreen ? <Minimize /> : <Maximize />}
                    </Button>


                </div>
            )}

        </div>
    )
}
