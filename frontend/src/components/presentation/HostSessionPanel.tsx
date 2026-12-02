
import { useEffect, useRef, useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import {
    Users,
    Heart,
    QrCode,
    Play,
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
}

export function HostSessionPanel({
    pdf,
    presentationId,
    pageNumber,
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

    const current = session?.id === created?.id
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
            setError("発表を開始できませんでした。")
        } finally {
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

    return (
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
                                : "発表を開始して聴講者を招待できます"}
                    </p>
                </div>

                {current?.status !== "live" ? (
                    <Button
                        disabled={busy || !presentationId}
                        onClick={() => void handleStart()}
                    >
                        <Play className="size-4" />
                        {busy ? "準備中..." : "発表開始"}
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
                    発表を開始するには、先に資料を保存してください。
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

            {/* QRコード */}
            {showQR && current?.status === "live" && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">

                    <div className="relative w-full max-w-sm rounded-2xl bg-white p-8 text-center text-black">

                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute right-3 top-3"
                            onClick={() => setShowQR(false)}
                        >
                            <X className="size-5" />
                        </Button>

                        <h2 className="text-xl font-bold">
                            発表に参加する
                        </h2>

                        <p className="mt-2 text-sm text-neutral-500">
                            スマートフォンで読み取ってください
                        </p>

                        <div className="my-6 flex justify-center">
                            <QRCodeSVG
                                value={joinUrl}
                                size={220}
                                level="M"
                                marginSize={4}
                            />
                        </div>

                        <p className="text-sm text-neutral-500">
                            参加コード
                        </p>

                        <p className="mt-2 text-4xl font-bold tracking-widest">
                            {current.join_code}
                        </p>

                        <p className="mt-4 break-all text-xs text-neutral-400">
                            {joinUrl}
                        </p>

                        <Button
                            className="mt-6 w-full"
                            onClick={() => setShowQR(false)}
                        >
                            閉じる
                        </Button>

                    </div>
                </div>
            )}

            {/* 発表終了時の公開設定 */}
            {showEnd && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">

                    <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 text-black">

                        <h2 className="text-xl font-bold">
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

        </section>
    )
}
