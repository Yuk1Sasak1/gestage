import { useEffect, useRef, useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import {
    Users,
    Heart,
    QrCode,
    Play,
    CirclePlay,
    Maximize,
    Minimize,
    Square,
    X,
} from "lucide-react"

import type { PDFDocumentProxy } from "pdfjs-dist"

import { Button } from "@/components/ui/button"
import { useSession } from "@/hooks/useSession"

import {
    createSession,
    uploadSessionSlides,
    startSession,
    updateSessionPage,
    endSession,
} from "@/lib/sessions"

import type {
    PresentationSession,
    Visibility,
} from "@/lib/sessions"

type Props = {
    pdf: PDFDocumentProxy
    presentationId: string | null
    pageNumber: number
    showPanel: boolean
    isFullscreen: boolean
    onClosePanel: () => void
    onPresent: () => void
    onToggleFullscreen: () => void
    onEnd: () => void
}

export function HostSessionPanel({
    pdf,
    presentationId,
    pageNumber,
    showPanel,
    isFullscreen,
    onClosePanel,
    onPresent,
    onToggleFullscreen,
    onEnd,
}: Props) {
    const [created, setCreated] =
        useState<PresentationSession | null>(null)

    const [busy, setBusy] = useState(false)
    const [progress, setProgress] = useState("")
    const [error, setError] = useState("")
    const [showQR, setShowQR] = useState(false)
    const [showEnd, setShowEnd] = useState(false)

    const [visibility, setVisibility] =
        useState<Visibility>("private")

    const [publicPages, setPublicPages] =
        useState<number[]>([])

    const { session, stats, refresh } = useSession(
        created?.id ?? null,
        pageNumber,
        true
    )

    // Realtimeの反映が遅れても、直前に成功した状態遷移を巻き戻さない。
    const statusOrder = { waiting: 0, live: 1, ended: 2 } as const
    const current = session && created && session.id === created.id &&
        statusOrder[session.status] >= statusOrder[created.status]
        ? session
        : created

    const activeId =
        current?.status === "live" ? current.id : null

    const pageQueue = useRef<Promise<void>>(
        Promise.resolve()
    )

    // 発表者のページ番号を共有
    useEffect(() => {
        if (!activeId) return

        pageQueue.current = pageQueue.current
            .catch(() => undefined)
            .then(() => updateSessionPage(activeId, pageNumber))
            .catch(console.error)
    }, [activeId, pageNumber])

    // 発表開始
    const handleStart = async () => {
        if (!presentationId || busy) return

        setBusy(true)
        setError("")

        try {
            setProgress("セッションを準備中...")

            const next =
                created?.status === "waiting"
                    ? created
                    : await createSession(
                        presentationId,
                        pdf.numPages
                    )

            setCreated(next)

            await uploadSessionSlides(
                pdf,
                next.id,
                (number, total) => {
                    setProgress(
                        `資料を準備中 ${number} / ${total}`
                    )
                }
            )

            // 現在のDB仕様では live になってから聴講者が参加できる。
            // QR待機中も同じセッションを維持する。
            await startSession(next.id)

            setCreated({
                ...next,
                status: "live",
            })

            setShowQR(true)
            setProgress("")

            void refresh()
        } catch (error) {
            console.error(error)
            setError("招待の準備に失敗しました。もう一度お試しください。")
        } finally {
            setProgress("")
            setBusy(false)
        }
    }

    // 公開するページを選択
    const togglePublicPage = (page: number) => {
        setPublicPages((previous) =>
            previous.includes(page)
                ? previous.filter((item) => item !== page)
                : [...previous, page]
        )
    }

    // 発表終了
    const handleEnd = async () => {
        if (!current || busy) return

        if (
            visibility === "selected" &&
            publicPages.length === 0
        ) {
            return
        }

        setBusy(true)
        setError("")

        try {
            await endSession(
                current.id,
                visibility,
                publicPages
            )

            setCreated({
                ...current,
                status: "ended",
                visibility,
                public_pages: publicPages,
            })

            setShowEnd(false)
            setShowQR(false)
            onEnd()

            void refresh()
        } catch (error) {
            console.error(error)
            setError("発表を終了できませんでした。")
        } finally {
            setBusy(false)
        }
    }

    const baseUrl = (
        import.meta.env.VITE_PUBLIC_APP_URL ||
        window.location.origin
    ).replace(/\/$/, "")

    const joinUrl = current
        ? `${baseUrl}/join?code=${current.join_code}`
        : ""

    const openPresentation = () => {
        setShowQR(false)
        onClosePanel()
        onPresent()
    }

    return (
        <>
            {showPanel && !isFullscreen && (
                <section className="mt-4 rounded-xl border bg-white p-4 text-black">

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-semibold">
                                発表セッション
                            </h2>

                            <p className="mt-1 text-xs text-neutral-500">
                                {current?.status === "live"
                                    ? "発表中"
                                    : current?.status === "ended"
                                        ? "発表終了"
                                        : "聴講者を招待できます"}
                            </p>
                        </div>

                        {current?.status !== "live" ? (
                            <Button
                                disabled={busy || !presentationId}
                                onClick={() => void handleStart()}
                            >
                                <Play className="size-4" />
                                {busy ? "準備中..." : "招待を開始"}
                            </Button>
                        ) : (
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => setShowQR(true)}
                                >
                                    <QrCode className="size-4" />
                                    QRコード
                                </Button>

                                <Button
                                    variant="outline"
                                    disabled={busy}
                                    onClick={() => setShowEnd(true)}
                                >
                                    <Square className="size-4" />
                                    発表終了
                                </Button>
                            </div>
                        )}
                    </div>

                    {!presentationId && (
                        <p className="mt-3 text-xs text-neutral-500">
                            招待するには、先に資料を保存してください。
                        </p>
                    )}

                    {busy && progress && (
                        <p role="status" className="mt-3 text-sm">
                            {progress}
                        </p>
                    )}

                    {error && (
                        <p role="alert" className="mt-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    {current?.status === "live" && (
                        <div className="mt-4 grid grid-cols-3 gap-3">

                            <div className="rounded-lg bg-neutral-100 p-4 text-center">
                                <Users className="mx-auto size-5" />
                                <p className="mt-2 text-2xl font-bold">
                                    {stats.participants}
                                </p>
                                <p className="text-xs text-neutral-500">
                                    参加者
                                </p>
                            </div>

                            <div className="rounded-lg bg-neutral-100 p-4 text-center">
                                <Heart className="mx-auto size-5 text-red-500" />
                                <p className="mt-2 text-2xl font-bold">
                                    {stats.likes}
                                </p>
                                <p className="text-xs text-neutral-500">
                                    いいね
                                </p>
                            </div>

                            <div className="rounded-lg bg-neutral-100 p-4 text-center">
                                <p>👏</p>
                                <p className="mt-2 text-2xl font-bold">
                                    {stats.claps}
                                </p>
                                <p className="text-xs text-neutral-500">
                                    拍手
                                </p>
                            </div>

                        </div>
                    )}

                </section>
            )}

            {/* 全画面でも同じセッションを維持し、QR再表示と終了を可能にする。 */}
            {isFullscreen && current?.status === "live" && !showQR && !showEnd && (
                <div className="absolute right-4 top-4 z-30 flex items-center gap-2 text-white">
                    <div className="flex h-11 items-center gap-4 rounded-full bg-neutral-900/90 px-4 shadow-sm">

                        <span className="flex items-center gap-2 text-base tabular-nums" title="参加人数">
                            <Users className="size-[18px] text-neutral-400" strokeWidth={1.7} />
                            {stats.participants}
                        </span>

                        <span className="flex items-center gap-2 text-base tabular-nums" title="いいね">
                            <Heart className="size-[18px] text-neutral-400" strokeWidth={1.7} />
                            {stats.likes}
                        </span>

                        <span className="flex items-center gap-2 text-base tabular-nums" title="拍手">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="size-[18px] text-neutral-400"
                                aria-hidden="true"
                            >
                                <path d="m8 13-3-4a1.5 1.5 0 0 1 2.4-1.8l4 4.8-3-6a1.5 1.5 0 0 1 2.7-1.3l3 6-1-5a1.5 1.5 0 0 1 3-.5l1.5 8a6 6 0 0 1-11 4l-3-4a1.5 1.5 0 0 1 2.3-1.9L8 14" />
                                <path d="m19 3 1 2M22 8l-2 1" />
                            </svg>
                            {stats.claps}
                        </span>

                        <div className="h-5 w-px bg-neutral-700" />

                        <button
                            type="button"
                            title="QRコードを再表示"
                            aria-label="QRコードを再表示"
                            className="rounded-full p-2 transition-colors hover:bg-white/10"
                            onClick={() => setShowQR(true)}
                        >
                            <QrCode className="size-[18px]" strokeWidth={1.7} />
                        </button>
                    </div>

                    <button
                        type="button"
                        title="発表終了"
                        disabled={busy}
                        onClick={() => setShowEnd(true)}
                        className="flex h-11 items-center gap-2 rounded-full bg-neutral-900/90 px-4 text-sm font-medium shadow-sm transition-colors hover:bg-neutral-700 disabled:opacity-50"
                    >
                        <Square className="size-[18px]" strokeWidth={1.7} />
                        発表終了
                    </button>
                </div>
            )}

            {/* 会場向けQRコード専用画面。4モジュール分の余白を確保する。 */}
            {showQR && current?.status === "live" && (
                <div role="dialog" aria-modal="true" aria-labelledby="session-qr-title" data-session-dialog
                    className="fixed inset-0 z-[100] flex h-dvh w-full flex-col overflow-y-auto bg-white text-neutral-900">
                    <header className="flex shrink-0 items-center justify-between px-5 py-4 sm:px-8">
                        <span className="text-xl font-semibold tracking-tight sm:text-2xl">gestage.</span>
                        <div className="flex items-center gap-2">
                            <button type="button" aria-label={isFullscreen ? "全画面表示を終了" : "全画面表示"}
                                title={isFullscreen ? "全画面表示を終了" : "全画面表示"}
                                className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                                onClick={onToggleFullscreen}>
                                {isFullscreen ? <Minimize className="size-5" strokeWidth={1.5} /> : <Maximize className="size-5" strokeWidth={1.5} />}
                            </button>
                            <button type="button" aria-label="QRコードを閉じる" className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900" onClick={() => setShowQR(false)}>
                                <X className="size-5" strokeWidth={1.5} />
                            </button>
                        </div>
                    </header>
                    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-2 sm:gap-4">
                        <h2 id="session-qr-title" className="text-center text-[clamp(1.4rem,3.4vw,3rem)] font-semibold tracking-tight">スマホで発表に参加</h2>
                        <QRCodeSVG value={joinUrl} size={512} level="M" marginSize={4} bgColor="#ffffff" fgColor="#000000"
                            className="block h-auto shrink-0" style={{ width: "min(48dvh, 80vw)", maxHeight: "48dvh" }} />
                        <div className="space-y-1 text-center">
                            <p className="text-sm text-neutral-500 sm:text-base">参加コード</p>
                            <p className="text-[clamp(2rem,5vw,4rem)] leading-none font-semibold tracking-wider tabular-nums">
                                {current.join_code.slice(0, 3)} {current.join_code.slice(3)}
                            </p>
                        </div>
                        <p role="status" className="flex items-center gap-2 text-base text-neutral-600 sm:text-xl">
                            <Users className="size-5" strokeWidth={1.6} />
                            <span><span className="font-medium tabular-nums">{stats.participants}</span>人が参加中</span>
                        </p>
                    </main>
                    <footer className="flex shrink-0 justify-end px-5 py-4 sm:px-8 sm:py-6">
                        <button type="button" onClick={openPresentation}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:px-6 sm:py-4 sm:text-base">
                            <CirclePlay className="size-5" strokeWidth={1.7} />
                            発表開始
                        </button>
                    </footer>
                </div>
            )}

            {/* 発表終了時の公開設定 */}
            {showEnd && current?.status === "live" && (
                <div role="dialog" aria-modal="true" aria-labelledby="session-end-title" data-session-dialog className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-6">

                    <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 text-black">

                        <h2 id="session-end-title" className="text-xl font-bold">
                            発表を終了する
                        </h2>

                        <p className="mt-2 text-sm text-neutral-500">
                            発表終了後の資料公開範囲を選択してください。
                        </p>

                        <div className="mt-6 space-y-3">
                            {[
                                ["all", "すべてのページを公開"],
                                ["selected", "指定したページのみ公開"],
                                ["private", "公開しない"],
                            ].map(([value, label]) => (
                                <label
                                    key={value}
                                    className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm"
                                >
                                    <input
                                        type="radio"
                                        name="visibility"
                                        checked={visibility === value}
                                        onChange={() =>
                                            setVisibility(value as Visibility)
                                        }
                                    />
                                    {label}
                                </label>
                            ))}
                        </div>

                        {visibility === "selected" && (
                            <div className="mt-4 grid grid-cols-5 gap-2">
                                {Array.from(
                                    { length: pdf.numPages },
                                    (_, index) => index + 1
                                ).map((page) => (
                                    <Button
                                        key={page}
                                        variant={
                                            publicPages.includes(page)
                                                ? "default"
                                                : "outline"
                                        }
                                        onClick={() => togglePublicPage(page)}
                                    >
                                        {page}
                                    </Button>
                                ))}
                            </div>
                        )}

                        {error && (
                            <p className="mt-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        <div className="mt-6 flex justify-end gap-2">
                            <Button
                                variant="outline"
                                disabled={busy}
                                onClick={() => setShowEnd(false)}
                            >
                                キャンセル
                            </Button>

                            <Button
                                disabled={
                                    busy ||
                                    (
                                        visibility === "selected" &&
                                        publicPages.length === 0
                                    )
                                }
                                onClick={() => void handleEnd()}
                            >
                                {busy ? "処理中..." : "発表を終了"}
                            </Button>
                        </div>

                    </div>
                </div>
            )}

        </>
    )
}


