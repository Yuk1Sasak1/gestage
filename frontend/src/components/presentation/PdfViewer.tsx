import { useEffect, useRef, useState, useCallback } from "react"
import {
    ChevronLeft,
    ChevronRight,
    Maximize,
    Minimize,
    Video,
    VideoOff,
} from "lucide-react"

import { Save } from "lucide-react"
import {
    savePresentation,
    updateEffects,
} from "@/lib/presentations"

import type {
    Presentation,
} from "@/lib/presentations"
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist"

import { Button } from "@/components/ui/button"
import { pdfjs } from "@/lib/pdf"
import { useGesture } from "@/hooks/useGesture"
import { Mic, MicOff, Settings } from "lucide-react"
import { useVoiceEffects } from "@/hooks/useVoiceEffects"
import { HostSessionPanel } from "@/components/presentation/HostSessionPanel"
import {
    VoiceEffectsPanel,
    VoiceEffectOverlay,
} from "@/components/presentation/VoiceEffectsPanel"

type PdfViewerProps = {
    file: File
    presentation?: Presentation
}

export function PdfViewer({
    file,
    presentation,
}: PdfViewerProps) {


    const canvasRef = useRef<HTMLCanvasElement>(null)
    const viewerRef = useRef<HTMLDivElement>(null)

    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
    const [pageNumber, setPageNumber] = useState(1)
    const [error, setError] = useState("")
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [gestureEnabled, setGestureEnabled] = useState(false)
    const [aspectRatio, setAspectRatio] = useState(16 / 9)
    const [showVoiceSettings, setShowVoiceSettings] = useState(false)
    const voice = useVoiceEffects(
        pdf,
        pageNumber,
        presentation?.effects
    )

    const [savedId, setSavedId] = useState(
        presentation?.id ?? null
    )

    const [saving, setSaving] = useState(false)
    const [saveMessage, setSaveMessage] = useState("")

    const handleSave = async () => {
        if (saving) return

        setSaving(true)
        setSaveMessage("")

        try {
            if (savedId) {
                await updateEffects(
                    savedId,
                    voice.allEffects
                )
            } else {
                const saved = await savePresentation(
                    file,
                    voice.allEffects
                )

                setSavedId(saved.id)
            }

            setSaveMessage("保存しました")
        } catch (error) {
            console.error(error)
            setSaveMessage("保存に失敗しました")
        } finally {
            setSaving(false)
        }
    }


    // ページ切り替え
    const nextPage = useCallback(() => {
        setPageNumber((prev) =>
            Math.min(prev + 1, pdf?.numPages ?? 1)
        )
    }, [pdf])

    const previousPage = useCallback(() => {
        setPageNumber((prev) => Math.max(prev - 1, 1))
    }, [])

    // ジェスチャー認識
    const { videoRef, pointer, status } = useGesture({
        enabled: gestureEnabled && pdf !== null && !error,
        onNext: nextPage,
        onPrevious: previousPage,
    })

    // 全画面表示の切り替え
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

    // 全画面表示の状態を監視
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

    // PDFの読み込み
    useEffect(() => {
        let cancelled = false
        let loadingTask:
            | ReturnType<typeof pdfjs.getDocument>
            | undefined

        const loadPdf = async () => {
            try {
                const buffer = await file.arrayBuffer()

                if (cancelled) return

                loadingTask = pdfjs.getDocument({
                    data: buffer,
                })

                const document = await loadingTask.promise

                if (!cancelled) {
                    setPdf(document)
                }
            } catch (error) {
                console.error(error)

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

    // スライドをCanvasに描画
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

                const viewport = page.getViewport({
                    scale: 2,
                })

                canvas.width = Math.ceil(viewport.width)
                canvas.height = Math.ceil(viewport.height)

                setAspectRatio(viewport.width / viewport.height)

                renderTask = page.render({
                    canvas,
                    canvasContext: context,
                    viewport,
                })

                await renderTask.promise
            } catch (error) {
                if (!cancelled) {
                    console.error(error)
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

    // キーボード操作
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
                    nextPage()
                    break

                case "ArrowLeft":
                    e.preventDefault()
                    previousPage()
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
    }, [pdf, nextPage, previousPage, toggleFullscreen])

    // エラー表示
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
                    ? "relative flex h-screen w-full flex-col bg-black p-2 text-white"
                    : "relative w-full"
            }
        >
            {/* ジェスチャー認識用カメラ */}
            <video
                ref={videoRef}
                muted
                autoPlay
                playsInline
                className="pointer-events-none absolute size-px opacity-0"
            />

            {/* 読み込み中 */}
            {!pdf && (
                <p className="p-10 text-center text-neutral-500">
                    PDFを読み込み中...
                </p>
            )}

            {/* スライド表示領域 */}
            <div
                className={
                    isFullscreen
                        ? "flex min-h-0 flex-1 items-center justify-center overflow-hidden"
                        : "flex justify-center rounded-xl bg-neutral-100 p-4"
                }
            >
                <div
                    className={
                        isFullscreen
                            ? "relative max-h-full max-w-full"
                            : "relative w-fit max-w-full"
                    }
                    style={
                        isFullscreen
                            ? {
                                aspectRatio,
                                width: `min(100%, calc((100dvh - 88px) * ${aspectRatio}))`,
                            }
                            : undefined
                    }
                >
                    <canvas
                        ref={canvasRef}
                        className={
                            isFullscreen
                                ? "block h-auto w-full"
                                : "block h-auto max-w-full shadow-sm"
                        }
                    />

                    <VoiceEffectOverlay rule={voice.activeRule} />

                    {/* ジェスチャーポインター */}
                    {pointer && (
                        <div
                            className="pointer-events-none absolute z-20 size-5 rounded-full border-2 border-white bg-red-500 shadow-md"
                            style={{
                                left: `${pointer.x * 100}%`,
                                top: `${pointer.y * 100}%`,
                                transform: "translate(-50%, -50%)",
                            }}
                        />
                    )}
                </div>
            </div>

            {/* 操作ボタン */}
            {pdf && (
                <div className="mt-4 flex shrink-0 flex-wrap items-center justify-center gap-4 pb-2">

                    {/* 前のページ */}
                    <Button
                        variant="outline"
                        size="icon"
                        aria-label="前のページ"
                        disabled={pageNumber <= 1}
                        onClick={previousPage}
                        className={isFullscreen ? "text-black" : ""}
                    >
                        <ChevronLeft />
                    </Button>

                    {/* ページ番号 */}
                    <span className="text-sm tabular-nums">
                        {pageNumber} / {pdf.numPages}
                    </span>

                    {/* 次のページ */}
                    <Button
                        variant="outline"
                        size="icon"
                        aria-label="次のページ"
                        disabled={pageNumber >= pdf.numPages}
                        onClick={nextPage}
                        className={isFullscreen ? "text-black" : ""}
                    >
                        <ChevronRight />
                    </Button>

                    {/* 全画面表示 */}
                    <Button
                        variant="outline"
                        size="icon"
                        aria-label={
                            isFullscreen
                                ? "全画面表示を終了"
                                : "全画面表示"
                        }
                        onClick={toggleFullscreen}
                        className={isFullscreen ? "text-black" : ""}
                    >
                        {isFullscreen ? <Minimize /> : <Maximize />}
                    </Button>

                    {/* ジェスチャー操作 */}
                    <Button
                        variant={gestureEnabled ? "default" : "outline"}
                        size="icon"
                        aria-label={
                            gestureEnabled
                                ? "ジェスチャー操作を停止"
                                : "ジェスチャー操作を開始"
                        }
                        aria-pressed={gestureEnabled}
                        onClick={() =>
                            setGestureEnabled((prev) => !prev)
                        }
                        className={
                            isFullscreen
                                ? gestureEnabled
                                    ? "border border-white"
                                    : "text-black"
                                : ""
                        }
                    >
                        {gestureEnabled ? <Video /> : <VideoOff />}
                    </Button>

                    {/* 認識状態 */}
                    <span
                        role="status"
                        className={`text-xs ${status === "認識中"
                            ? "text-green-500"
                            : "opacity-70"
                            }`}
                    >
                        {status}
                    </span>

                    <Button
                        variant={voice.enabled ? "default" : "outline"}
                        size="icon"
                        aria-label="音声認識の切り替え"
                        aria-pressed={voice.enabled}
                        onClick={voice.toggle}
                        className={
                            isFullscreen && !voice.enabled
                                ? "text-black"
                                : ""
                        }
                    >
                        {voice.enabled ? <Mic /> : <MicOff />}
                    </Button>

                    <span
                        role="status"
                        className="text-xs opacity-70"
                    >
                        音声：{voice.status}
                    </span>

                    {!isFullscreen && (
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label="強調演出の設定"
                            onClick={() =>
                                setShowVoiceSettings((prev) => !prev)
                            }
                        >
                            <Settings />
                        </Button>
                    )}

                    {!isFullscreen && (
                        <>
                            <Button
                                variant="outline"
                                disabled={saving}
                                onClick={handleSave}
                            >
                                <Save className="size-4" />
                                {saving ? "保存中..." : "保存"}
                            </Button>

                            <span role="status" className="text-xs">
                                {saveMessage}
                            </span>
                        </>
                    )}

                </div>
            )}

            {pdf && (
                <div className={isFullscreen ? "hidden" : ""}>
                    <HostSessionPanel
                        pdf={pdf}
                        presentationId={savedId}
                        pageNumber={pageNumber}
                    />
                </div>
            )}

            {showVoiceSettings && !isFullscreen && (
                <VoiceEffectsPanel
                    rules={voice.rules}
                    regions={voice.regions}
                    onUpdate={voice.updateRule}
                    onPreview={(rule) => {
                        viewerRef.current?.scrollIntoView({
                            block: "start",
                        })
                        voice.preview(rule)
                    }}
                />
            )}
        </div>
    )
}
