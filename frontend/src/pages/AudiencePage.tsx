
import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"

import {
    ChevronLeft,
    ChevronRight,
    Heart,
    Bookmark,
    Users,
    ArrowLeft,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useSession } from "@/hooks/useSession"

import {
    downloadSlide,
    toggleLike,
    addClap,
    toggleBookmark,
    getBookmarks,
} from "@/lib/sessions"

// スライド画像を表示するコンポーネント
function SlideImage({
    sessionId,
    page,
}: {
    sessionId: string
    page: number
}) {
    const [url, setUrl] = useState("")
    const [error, setError] = useState("")

    useEffect(() => {
        let cancelled = false
        let objectUrl = ""

        const load = async () => {
            try {
                const blob = await downloadSlide(
                    sessionId,
                    page
                )

                if (cancelled) return

                objectUrl = URL.createObjectURL(blob)

                setUrl(objectUrl)
            } catch (error) {
                console.error(error)

                if (!cancelled) {
                    setError("スライドを表示できませんでした。")
                }
            }
        }

        void load()

        return () => {
            cancelled = true

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl)
            }
        }
    }, [sessionId, page])

    return (
        <div className="flex min-h-48 items-center justify-center overflow-hidden rounded-xl bg-neutral-100">
            {error ? (
                <p className="p-6 text-sm text-neutral-500">
                    {error}
                </p>
            ) : url ? (
                <img
                    src={url}
                    alt={`スライド ${page}`}
                    className="block h-auto w-full"
                />
            ) : (
                <p className="p-6 text-sm text-neutral-500">
                    読み込み中...
                </p>
            )}
        </div>
    )
}

export function AudiencePage() {
    const { id } = useParams()

    const [page, setPage] = useState(1)
    const [bookmarks, setBookmarks] =
        useState<number[]>([])

    const [busy, setBusy] = useState(false)
    const [actionError, setActionError] = useState("")

    const {
        session,
        stats,
        error,
        refresh,
    } = useSession(
        id ?? null,
        page,
        false
    )

    const live = session?.status === "live"
    const ended = session?.status === "ended"

    const allowedPages = session
        ? live || (ended && session.visibility === "all")
            ? Array.from(
                { length: session.total_pages },
                (_, index) => index + 1
            )
            : ended && session.visibility === "selected"
                ? [...session.public_pages].sort((a, b) => a - b)
                : []
        : []

    const currentPage = allowedPages.includes(page)
        ? page
        : allowedPages[0] ?? null

    const currentIndex = currentPage === null
        ? -1
        : allowedPages.indexOf(currentPage)

    const visibleBookmarks = bookmarks.filter(
        (number) => allowedPages.includes(number)
    )

    // 保存済みブックマークの取得
    useEffect(() => {
        if (!id) return

        let cancelled = false

        const load = async () => {
            try {
                const data = await getBookmarks(id)

                if (!cancelled) {
                    setBookmarks(data)
                }
            } catch (error) {
                console.error(error)
            }
        }

        void load()

        return () => {
            cancelled = true
        }
    }, [id])

    const handleLike = async () => {
        if (!id || !currentPage || !live || busy) return

        setBusy(true)
        setActionError("")

        try {
            await toggleLike(id, currentPage)
            await refresh()
        } catch (error) {
            console.error(error)
            setActionError("いいねに失敗しました。")
        } finally {
            setBusy(false)
        }
    }

    const handleClap = async () => {
        if (!id || !currentPage || !live || busy) return

        setBusy(true)
        setActionError("")

        try {
            await addClap(id, currentPage)
            await refresh()
        } catch (error) {
            console.error(error)
            setActionError("拍手に失敗しました。")
        } finally {
            setBusy(false)
        }
    }

    const handleBookmark = async () => {
        if (!id || !currentPage || busy) return

        setBusy(true)
        setActionError("")

        try {
            const active = await toggleBookmark(
                id,
                currentPage
            )

            setBookmarks((previous) =>
                active
                    ? [...new Set([...previous, currentPage])]
                        .sort((a, b) => a - b)
                    : previous.filter(
                        (number) => number !== currentPage
                    )
            )

            await refresh()
        } catch (error) {
            console.error(error)
            setActionError("保存に失敗しました。")
        } finally {
            setBusy(false)
        }
    }

    if (!id || (error && !session)) {
        return (
            <main className="flex-1 bg-white p-8 text-center text-black">
                <p className="text-sm">
                    発表情報を取得できませんでした。
                </p>

                <Link
                    to="/join"
                    className="mt-4 inline-block text-sm underline"
                >
                    参加画面に戻る
                </Link>
            </main>
        )
    }

    if (!session) {
        return (
            <main className="flex-1 bg-white p-8 text-center text-neutral-500">
                発表情報を読み込み中...
            </main>
        )
    }

    return (
        <main className="flex-1 bg-white px-4 py-6 text-black">

            <div className="mx-auto max-w-3xl">

                <Link
                    to="/join"
                    className="inline-flex items-center gap-2 text-xs text-neutral-500"
                >
                    <ArrowLeft className="size-4" />
                    参加画面に戻る
                </Link>

                {/* 発表情報 */}
                <div className="mt-5 flex items-center justify-between gap-3">

                    <div className="min-w-0">
                        <div className="flex items-center gap-2">

                            <span
                                className={`size-2 rounded-full ${live
                                        ? "bg-green-500"
                                        : "bg-neutral-400"
                                    }`}
                            />

                            <p className="text-xs text-neutral-500">
                                {live
                                    ? "発表中"
                                    : ended
                                        ? "発表終了"
                                        : "準備中"}
                            </p>

                        </div>

                        <h1 className="mt-2 truncate text-xl font-bold">
                            {session.title}
                        </h1>
                    </div>

                    {live && (
                        <div className="flex shrink-0 items-center gap-2 text-sm">
                            <Users className="size-4" />
                            {stats.participants}人
                        </div>
                    )}

                </div>

                {(error || actionError) && (
                    <p role="alert" className="mt-4 text-sm text-red-600">
                        {actionError || error}
                    </p>
                )}

                {/* 公開スライド */}
                {currentPage !== null ? (
                    <>
                        <div className="mt-6">
                            <SlideImage
                                key={`${id}:${currentPage}:${session.status}`}
                                sessionId={id}
                                page={currentPage}
                            />
                        </div>

                        {/* ページ操作 */}
                        <div className="mt-4 flex items-center justify-center gap-5">

                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="前のページ"
                                disabled={currentIndex <= 0}
                                onClick={() =>
                                    setPage(
                                        allowedPages[currentIndex - 1]
                                    )
                                }
                            >
                                <ChevronLeft />
                            </Button>

                            <span className="text-sm tabular-nums">
                                {currentPage} / {session.total_pages}
                            </span>

                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="次のページ"
                                disabled={
                                    currentIndex >= allowedPages.length - 1
                                }
                                onClick={() =>
                                    setPage(
                                        allowedPages[currentIndex + 1]
                                    )
                                }
                            >
                                <ChevronRight />
                            </Button>

                        </div>

                        {live && (
                            <div className="mt-4 text-center">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        setPage(session.current_page)
                                    }
                                >
                                    発表者のページに移動
                                    ({session.current_page})
                                </Button>
                            </div>
                        )}

                        {/* リアクション */}
                        <div className="mt-6 grid grid-cols-3 gap-3">

                            <button
                                type="button"
                                disabled={busy || !live}
                                aria-pressed={page === currentPage && stats.liked}
                                onClick={() => void handleLike()}
                                className="flex flex-col items-center gap-2 rounded-xl border p-4 disabled:opacity-50"
                            >
                                <Heart
                                    className={`size-6 ${page === currentPage && stats.liked
                                            ? "fill-red-500 text-red-500"
                                            : ""
                                        }`}
                                />

                                <span className="font-semibold">
                                    {page === currentPage ? stats.likes : "—"}
                                </span>

                                <span className="text-xs text-neutral-500">
                                    いいね
                                </span>
                            </button>

                            <button
                                type="button"
                                disabled={busy || !live}
                                onClick={() => void handleClap()}
                                className="flex flex-col items-center gap-2 rounded-xl border p-4 disabled:opacity-50"
                            >
                                <span className="text-2xl leading-6">
                                    👏
                                </span>

                                <span className="font-semibold">
                                    {page === currentPage ? stats.claps : "—"}
                                </span>

                                <span className="text-xs text-neutral-500">
                                    拍手
                                </span>
                            </button>

                            <button
                                type="button"
                                disabled={busy}
                                aria-pressed={bookmarks.includes(currentPage)}
                                onClick={() => void handleBookmark()}
                                className="flex flex-col items-center gap-2 rounded-xl border p-4 disabled:opacity-50"
                            >
                                <Bookmark
                                    className={`size-6 ${bookmarks.includes(currentPage)
                                            ? "fill-black"
                                            : ""
                                        }`}
                                />

                                <span className="text-sm font-semibold">
                                    {bookmarks.includes(currentPage)
                                        ? "保存済み"
                                        : "保存"}
                                </span>

                                <span className="text-xs text-neutral-500">
                                    スライド
                                </span>
                            </button>

                        </div>

                        {/* ブックマーク一覧 */}
                        <section className="mt-8 rounded-xl border p-4">

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Bookmark className="size-4" />
                                    <h2 className="text-sm font-semibold">
                                        保存したスライド
                                    </h2>
                                </div>

                                <span className="text-xs text-neutral-500">
                                    {visibleBookmarks.length}件
                                </span>
                            </div>

                            {visibleBookmarks.length === 0 ? (
                                <p className="mt-4 text-xs text-neutral-400">
                                    気になったスライドを保存できます。
                                </p>
                            ) : (
                                <div className="mt-4 grid grid-cols-4 gap-2">
                                    {visibleBookmarks.map((number) => (
                                        <Button
                                            key={number}
                                            variant="outline"
                                            onClick={() => setPage(number)}
                                        >
                                            {number}
                                        </Button>
                                    ))}
                                </div>
                            )}

                        </section>
                    </>
                ) : (
                    <div className="mt-8 rounded-xl border p-10 text-center">
                        <p className="font-medium">
                            {ended
                                ? "発表は終了しました"
                                : "発表の開始をお待ちください"}
                        </p>

                        <p className="mt-3 text-sm text-neutral-500">
                            {ended
                                ? "この資料は公開されていません。"
                                : "現在閲覧できる資料はありません。"}
                        </p>
                    </div>
                )}

            </div>

        </main>
    )
}
