import { useEffect, useRef, useState, useCallback } from "react"
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Maximize,
    Minimize,
    Hand,
    Sparkles,
    QrCode,
    Play,
    PanelLeft,
    MoreHorizontal,
    X,
    Underline,
    ZoomIn,
} from "lucide-react"

import { Save } from "lucide-react"
import {
    savePresentation,
    updateEffects,
} from "@/lib/presentations"

import type {
    Presentation,
    SavedEffects,
} from "@/lib/presentations"
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist"

import { Button } from "@/components/ui/button"
import { pdfjs } from "@/lib/pdf"
import { useGesture } from "@/hooks/useGesture"
import { Mic } from "lucide-react"
import { useVoiceEffects } from "@/hooks/useVoiceEffects"
import { HostSessionPanel } from "@/components/presentation/HostSessionPanel"
import {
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
    const [panel, setPanel] = useState<"assist" | "effects" | "invite" | "menu" | null>(null)
    const [sidebar, setSidebar] = useState(true)
    const togglePanel = (value: NonNullable<typeof panel>) =>
        setPanel(prev => prev === value ? null : value)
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
    const savedIdRef = useRef(presentation?.id ?? null)
    const persistedRef = useRef(presentation ? JSON.stringify(presentation.effects ?? {}) : null)
    const inFlightRef = useRef(false)
    const queuedRef = useRef(false)
    const mountedRef = useRef(false)
    const effectsKey = JSON.stringify(voice.allEffects)
    const latestRef = useRef(effectsKey)
    const [persistedKey, setPersistedKey] = useState(
        JSON.stringify(presentation?.effects ?? {})
    )

    useEffect(() => {
        mountedRef.current = true
        return () => { mountedRef.current = false }
    }, [])

    useEffect(() => {
        latestRef.current = effectsKey
    }, [effectsKey])

    // 初回登録と更新を直列化し、保存中の編集も取りこぼさない。
    const handleSave = useCallback(async () => {
        if (inFlightRef.current) {
            queuedRef.current = true
            return
        }
        if (savedIdRef.current && persistedRef.current === latestRef.current) return
        inFlightRef.current = true
        setSaving(true)
        setSaveMessage("")
        try {
            do {
                queuedRef.current = false
                const snapshot = latestRef.current
                const effects = JSON.parse(snapshot) as SavedEffects
                if (savedIdRef.current) {
                    if (snapshot !== persistedRef.current) {
                        await updateEffects(savedIdRef.current, effects)
                    }
                } else {
                    const saved = await savePresentation(file, effects)
                    savedIdRef.current = saved.id
                    if (mountedRef.current) setSavedId(saved.id)
                }
                persistedRef.current = snapshot
                if (mountedRef.current) setPersistedKey(snapshot)
            } while (mountedRef.current && queuedRef.current && latestRef.current !== persistedRef.current)
            if (mountedRef.current) setSaveMessage("")
        } catch (error) {
            console.error(error)
            if (mountedRef.current) setSaveMessage("保存に失敗しました")
        } finally {
            inFlightRef.current = false
            if (mountedRef.current) setSaving(false)
        }
    }, [file])

    // 同じ内容では再保存しない。失敗時は手動再試行または次の編集で再試行。
    useEffect(() => {
        if (!pdf || error || (savedId && effectsKey === persistedRef.current)) return
        const timer = window.setTimeout(() => { void handleSave() }, 1000)
        return () => window.clearTimeout(timer)
    }, [pdf, error, effectsKey, savedId, handleSave])

    const hasUnsavedChanges = !savedId || effectsKey !== persistedKey
    useEffect(() => {
        if (!pdf || (!hasUnsavedChanges && !saving)) return
        const warn = (event: BeforeUnloadEvent) => {
            event.preventDefault()
            event.returnValue = ""
        }
        window.addEventListener("beforeunload", warn)
        return () => window.removeEventListener("beforeunload", warn)
    }, [pdf, hasUnsavedChanges, saving])

    // ページ切り替え
    const nextPage = useCallback(() => {
        if (viewerRef.current?.querySelector("[data-session-dialog]")) return
        setPageNumber((prev) =>
            Math.min(prev + 1, pdf?.numPages ?? 1)
        )
    }, [pdf])

    const previousPage = useCallback(() => {
        if (viewerRef.current?.querySelector("[data-session-dialog]")) return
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

    const enterPresentation = useCallback(() => {
        setPanel(null)
        if (document.fullscreenElement !== viewerRef.current) {
            void viewerRef.current?.requestFullscreen().catch(error => {
                console.error("全画面表示に失敗しました", error)
                setPanel("invite")
            })
        }
    }, [])

    const finishPresentation = useCallback(() => {
        setPanel(null)
        if (document.fullscreenElement === viewerRef.current) {
            void document.exitFullscreen().catch(console.error)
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
            if (viewerRef.current?.querySelector("[data-session-dialog]")) return
            const target = e.target

            if (
                target instanceof HTMLElement &&
                (target.closest("input, textarea, select, [role=combobox], [role=listbox]") ||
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

    const title = file.name.replace(/\.pdf$/i, "")
    const tools = [
        { label: "アシスト", icon: Hand, key: "assist" },
        { label: "演出", icon: Sparkles, key: "effects" },
        { label: "招待", icon: QrCode, key: "invite" },
    ] as const

    // エラー表示
    if (error) {
        return (
            <p role="alert" className="p-6 text-center text-red-600">
                {error}
            </p>
        )
    }

    return (
        <div ref={viewerRef} className={isFullscreen
            ? "relative flex h-screen w-full flex-col bg-black text-white"
            : "relative overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900"}>
            <video ref={videoRef} muted autoPlay playsInline className="pointer-events-none absolute size-px opacity-0" />

            {!isFullscreen && (
                <>
                    <div className="grid grid-cols-[1fr_minmax(0,2fr)_1fr] items-center gap-2 px-4 py-3">
                        <div className="flex items-center gap-3">
                            <button type="button" title="スライド一覧" aria-label="スライド一覧" aria-pressed={sidebar} onClick={() => setSidebar(v => !v)} className="rounded-lg p-2 hover:bg-neutral-100"><PanelLeft className="size-5" /></button>
                            <span className="hidden text-xl font-semibold tracking-tight sm:block">gestage.</span>
                        </div>
                        <div className="min-w-0 text-center">
                            <p className="truncate text-sm font-medium" title={title}>{title}</p>
                            <p role="status" className={`mt-1 text-xs ${saveMessage === "保存に失敗しました" ? "text-red-600" : "text-neutral-500"}`}>
                                {saving ? "保存中…" : saveMessage || (!pdf ? "読み込み中…" : hasUnsavedChanges ? "保存待ち…" : "保存済み")}
                            </p>
                        </div>
                        <div className="flex justify-end">
                            <button type="button" aria-label="その他" aria-expanded={panel === "menu"} onClick={() => togglePanel("menu")} className="rounded-lg p-2 hover:bg-neutral-100"><MoreHorizontal className="size-5" /></button>
                        </div>
                    </div>
                    <div className="flex items-center justify-center gap-5 border-b border-neutral-200 px-3 pb-5 pt-2 sm:gap-9">
                        {tools.map(({ label, icon: Icon, key }) => (
                            <button type="button" key={key} disabled={!pdf} aria-pressed={panel === key} onClick={() => togglePanel(key)} className="group flex flex-col items-center gap-2 disabled:opacity-40">
                                <span className={`flex size-12 items-center justify-center rounded-xl transition-colors ${panel === key ? "bg-neutral-200 ring-1 ring-neutral-300" : "bg-neutral-100 group-hover:bg-neutral-200"}`}><Icon className="size-[22px]" strokeWidth={1.7} /></span>
                                <span className="text-xs text-neutral-600">{label}</span>
                            </button>
                        ))}
                        <button type="button" disabled={!pdf} onClick={toggleFullscreen} className="group flex flex-col items-center gap-2 disabled:opacity-40">
                            <span className="flex size-12 items-center justify-center rounded-xl bg-neutral-900 text-white transition-colors group-hover:bg-neutral-700"><Play className="size-[22px]" strokeWidth={1.7} /></span>
                            <span className="text-xs text-neutral-600">発表</span>
                        </button>
                    </div>
                </>
            )}

            <div className={isFullscreen ? "flex min-h-0 flex-1" : "flex min-h-[420px] flex-col md:flex-row"}>
                {!isFullscreen && sidebar && pdf && (
                    <aside className="flex shrink-0 gap-2 overflow-auto border-b border-neutral-200 bg-neutral-50 p-3 md:max-h-[65vh] md:w-36 md:flex-col md:border-b-0 md:border-r lg:w-44" aria-label="スライド一覧">
                        {Array.from({ length: pdf.numPages }, (_, index) => index + 1).map(number => (
                            <button key={number} type="button" aria-label={`スライド ${number}`} aria-current={number === pageNumber ? "page" : undefined} onClick={() => setPageNumber(number)} className={`w-24 shrink-0 rounded-lg p-2 text-left transition-colors md:w-full ${number === pageNumber ? "bg-neutral-200" : "hover:bg-neutral-100"}`}>
                                <SlideThumbnail pdf={pdf} number={number} />
                                <span className="mt-1 block text-xs tabular-nums text-neutral-500">{String(number).padStart(2, "0")}</span>
                            </button>
                        ))}
                    </aside>
                )}
                <main className={isFullscreen ? "flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden" : "relative flex min-w-0 flex-1 items-center justify-center bg-[#ebebed] p-4 lg:p-8"}>
                    {!pdf && <p className="absolute text-sm text-neutral-500">PDFを読み込み中…</p>}
                    <div className={`relative ${isFullscreen ? "max-h-full max-w-full" : "w-full max-w-5xl shadow-sm"} ${!pdf ? "invisible" : ""}`} style={isFullscreen ? { aspectRatio, width: `min(100%, calc((100dvh - 72px) * ${aspectRatio}))` } : { aspectRatio }}>
                        <canvas ref={canvasRef} className="block h-auto w-full" />
                        <VoiceEffectOverlay rule={voice.activeRule} />
                        {pointer && <div className="pointer-events-none absolute z-20 size-5 rounded-full border-2 border-white bg-red-500 shadow-md" style={{ left: `${pointer.x * 100}%`, top: `${pointer.y * 100}%`, transform: "translate(-50%, -50%)" }} />}
                    </div>
                </main>
                {!isFullscreen && panel && panel !== "invite" && (
                    <aside className="min-w-0 shrink-0 border-t border-neutral-200 bg-white p-4 md:max-h-[65vh] md:w-[300px] md:overflow-y-auto md:border-l md:border-t-0 lg:w-[340px]">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-sm font-semibold">{{ assist: "アシスト", effects: "演出", menu: "資料情報" }[panel]}</h2>
                            <button type="button" aria-label="パネルを閉じる" onClick={() => setPanel(null)} className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100"><X className="size-4" /></button>
                        </div>
                        {panel === "assist" && (
                            <div className="space-y-5">
                                <AssistSwitch icon={Hand} title="ジェスチャー" description="指差し・スワイプ" enabled={gestureEnabled} status={status} onToggle={() => setGestureEnabled(v => !v)} />
                                <div className="border-t border-neutral-200" />
                                <AssistSwitch icon={Mic} title="音声認識" description="発話による強調演出" enabled={voice.enabled} status={voice.status} onToggle={voice.toggle} />
                            </div>
                        )}
                        {panel === "effects" && (
                            <div className="space-y-3">
                                {voice.rules.length === 0 && <p className="py-8 text-center text-sm text-neutral-500">このページに演出はありません</p>}
                                {voice.rules.map(rule => (
                                    <div key={rule.id} className="space-y-3 rounded-xl border border-neutral-200 p-3">
                                        <div className="relative w-full">
                                            <select aria-label="強調対象" value={rule.region.id} onChange={e => { const region = voice.regions.find(r => r.id === e.target.value); if (region) voice.updateRule(rule.id, { region }) }} className="w-full appearance-none rounded-md bg-transparent py-2 pl-1 pr-7 text-sm font-medium outline-none focus:ring-2 focus:ring-neutral-400">
                                                {!voice.regions.some(r => r.id === rule.region.id) && <option value={rule.region.id}>{rule.region.text}</option>}
                                                {voice.regions.map(region => <option key={region.id} value={region.id}>{region.text}</option>)}
                                            </select>
                                            <ChevronDown aria-hidden="true" strokeWidth={1.5} className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Mic className="size-4 shrink-0 text-neutral-500" />
                                            <input aria-label="反応する言葉" placeholder="反応する言葉" value={rule.trigger} onChange={e => voice.updateRule(rule.id, { trigger: e.target.value })} className="min-w-0 flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-neutral-400" />
                                        </div>
                                        <div className="flex items-center gap-2 border-t border-neutral-100 pt-3">
                                            {([{ kind: "underline", label: "下線", icon: Underline }, { kind: "zoom", label: "拡大", icon: ZoomIn }] as const).map(({ kind, label, icon: Icon }) => (
                                                <button key={kind} type="button" aria-pressed={rule.kind === kind} onClick={() => voice.updateRule(rule.id, { kind })} className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs transition-colors ${rule.kind === kind ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"}`}><Icon className="size-4" />{label}</button>
                                            ))}
                                            <button type="button" title="プレビュー" aria-label={`${rule.region.text} の演出をプレビュー`} onClick={() => voice.preview(rule)} className="ml-auto flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 transition-colors hover:bg-neutral-200"><Play className="size-4" /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {panel === "menu" && (
                            <div className="space-y-3">
                                <p className="break-all text-sm font-medium">{file.name}</p>
                                <p className="text-xs text-neutral-500">{pdf?.numPages ?? 0} ページ</p>
                                <Button className="w-full" disabled={!pdf || saving || !hasUnsavedChanges} onClick={handleSave}><Save className="size-4" />{saving ? "保存中…" : saveMessage ? "再試行" : "変更を保存"}</Button>
                            </div>
                        )}
                    </aside>
                )}
            </div>

            {pdf && (
                <div className={`grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-2 ${isFullscreen ? "bg-black text-white" : "border-t border-neutral-200"}`}>
                    <div className="flex items-center gap-3">
                        <button type="button" aria-label="ジェスチャー切り替え" aria-pressed={gestureEnabled} title={status} onClick={() => setGestureEnabled(v => !v)} className={gestureEnabled ? "text-green-600" : "text-neutral-400"}><Hand className="size-4" /></button>
                        <button type="button" aria-label="音声認識切り替え" aria-pressed={voice.enabled} title={voice.status} onClick={voice.toggle} className={voice.enabled ? "text-green-600" : "text-neutral-400"}><Mic className="size-4" /></button>
                    </div>
                    <div className="flex items-center gap-3">
                        <button type="button" aria-label="前のページ" disabled={pageNumber <= 1} onClick={previousPage} className="rounded-md p-2 hover:bg-neutral-500/10 disabled:opacity-30"><ChevronLeft className="size-4" /></button>
                        <span className="text-xs tabular-nums">{pageNumber} / {pdf.numPages}</span>
                        <button type="button" aria-label="次のページ" disabled={pageNumber >= pdf.numPages} onClick={nextPage} className="rounded-md p-2 hover:bg-neutral-500/10 disabled:opacity-30"><ChevronRight className="size-4" /></button>
                    </div>
                    <div className="flex justify-end">
                        <button type="button" aria-label={isFullscreen ? "全画面表示を終了" : "全画面表示"} onClick={toggleFullscreen} className="rounded-md p-2 hover:bg-neutral-500/10">{isFullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}</button>
                    </div>
                </div>
            )}
            {/* パネルを閉じてもセッションをアンマウントしない。QRと終了画面は親のhiddenの外に置く。 */}
            {pdf && (
                <>
                    {!isFullscreen && panel === "invite" && (
                        <div className="border-t border-neutral-200 px-4 pt-4">
                            <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold">聴講者の招待</h2><button type="button" aria-label="招待パネルを閉じる" onClick={() => setPanel(null)}><X className="size-4" /></button></div>
                            {!savedId && <div className="mb-3 flex flex-wrap items-center gap-3"><p className="text-xs text-neutral-600">資料の保存完了後に招待できます。</p><Button size="sm" disabled={saving} onClick={handleSave}>{saving ? "保存中…" : "資料を保存"}</Button></div>}
                        </div>
                    )}
                    <HostSessionPanel
                        pdf={pdf}
                        presentationId={savedId}
                        pageNumber={pageNumber}
                        showPanel={panel === "invite"}
                        isFullscreen={isFullscreen}
                        onClosePanel={() => setPanel(null)}
                        onPresent={enterPresentation}
                        onToggleFullscreen={() => void toggleFullscreen()}
                        onEnd={finishPresentation}
                    />
                </>
            )}
        </div>
    )
}

function AssistSwitch({ icon: Icon, title, description, enabled, status, onToggle }: {
    icon: typeof Hand
    title: string
    description: string
    enabled: boolean
    status: string
    onToggle: () => void
}) {
    return <div className="space-y-2">
        <div className="flex items-center gap-3">
            <Icon className="size-5 shrink-0" />
            <div className="min-w-0 flex-1"><p className="text-sm font-medium">{title}</p><p className="mt-1 text-xs text-neutral-500">{description}</p></div>
            <button type="button" role="switch" aria-label={title} aria-checked={enabled} onClick={onToggle} className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${enabled ? "bg-neutral-900" : "bg-neutral-300"}`}><span className={`absolute left-1 top-1 size-4 rounded-full bg-white transition-transform ${enabled ? "translate-x-4" : "translate-x-0"}`} /></button>
        </div>
        <p role="status" className="text-xs text-neutral-500">{status}</p>
    </div>
}

function SlideThumbnail({ pdf, number }: { pdf: PDFDocumentProxy; number: number }) {
    const ref = useRef<HTMLCanvasElement>(null)
    const wrapper = useRef<HTMLDivElement>(null)
    useEffect(() => {
        let cancelled = false
        let task: RenderTask | undefined
        let started = false
        const render = async () => {
            if (started || cancelled) return
            started = true
            try {
                const page = await pdf.getPage(number)
                const canvas = ref.current
                if (cancelled || !canvas) return
                const base = page.getViewport({ scale: 1 })
                const viewport = page.getViewport({ scale: 240 / base.width })
                const context = canvas.getContext("2d")
                if (!context) return
                canvas.width = Math.ceil(viewport.width)
                canvas.height = Math.ceil(viewport.height)
                task = page.render({ canvas, canvasContext: context, viewport })
                await task.promise
            } catch (error) { if (!cancelled) console.error(error) }
        }
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); void render() }
        }, { rootMargin: "120px" })
        if (wrapper.current) observer.observe(wrapper.current)
        return () => { cancelled = true; observer.disconnect(); task?.cancel() }
    }, [pdf, number])
    return <div ref={wrapper} className="overflow-hidden rounded-md border border-neutral-200 bg-white"><canvas ref={ref} className="block h-auto w-full" /></div>
}
