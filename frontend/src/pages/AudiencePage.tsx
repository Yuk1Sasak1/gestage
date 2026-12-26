import { BrandLogo } from "@/components/layout/BrandLogo"
import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"

import {
    ChevronLeft,
    ChevronRight,
    Heart,
    Bookmark,
    Users,
    ArrowLeft,
    MoreHorizontal,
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
        <div className="flex min-h-48 items-center justify-center overflow-hidden bg-neutral-100">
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

    const [menuOpen, setMenuOpen] = useState(false)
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
        <main className="flex flex-1 flex-col bg-white text-neutral-900">
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 sm:px-6">
                <header className="relative flex items-center justify-between py-4">
                    <BrandLogo className="h-7 w-auto" />
                    <button type="button" aria-label="その他" aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(v => !v)}
                        className="flex size-11 items-center justify-center rounded-lg hover:bg-neutral-100">
                        <MoreHorizontal className="size-5" strokeWidth={1.7} />
                    </button>
                    {menuOpen && (
                        <div className="absolute right-0 top-full z-20 w-64 rounded-xl border border-neutral-200 bg-white p-3 shadow-lg">
                            <div className="flex items-center justify-between gap-2 px-2 py-2">
                                <h2 className="text-sm font-medium">保存したスライド</h2>
                                <span className="text-xs text-neutral-500">{visibleBookmarks.length}件</span>
                            </div>
                            {visibleBookmarks.length ? (
                                <div className="grid max-h-48 grid-cols-4 gap-2 overflow-auto p-2">
                                    {visibleBookmarks.map(number => (
                                        <Button key={number} variant="outline" onClick={() => { setPage(number); setMenuOpen(false) }}>
                                            {number}
                                        </Button>
                                    ))}
                                </div>
                            ) : <p className="px-2 py-3 text-xs text-neutral-500">保存したスライドはありません。</p>}
                            <Link to="/join" className="mt-2 flex min-h-11 items-center gap-2 border-t border-neutral-100 px-2 text-sm text-neutral-600 hover:text-black">
                                <ArrowLeft className="size-4" />参加画面に戻る
                            </Link>
                        </div>
                    )}
                </header>
                <div className="flex flex-1 flex-col justify-center pb-16 pt-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h1 className="min-w-0 truncate text-sm font-medium sm:text-base" title={session.title}>{session.title}</h1>
                        <span className="flex shrink-0 items-center gap-1.5 text-xs text-neutral-500">
                            <span className={`size-1.5 rounded-full ${live ? "bg-green-500" : "bg-neutral-400"}`} />
                            {live ? "LIVE" : ended ? "発表終了" : "準備中"}
                        </span>
                    </div>
                    {(error || actionError) && <p role="alert" className="mb-3 text-sm text-red-600">{actionError || error}</p>}
                    {currentPage !== null ? (
                        <>
                            <div className="overflow-hidden rounded-xl border border-neutral-200">
                                <SlideImage key={`${id}:${currentPage}:${session.status}`} sessionId={id} page={currentPage} />
                                <div className="flex items-center justify-center gap-5 bg-white px-2 py-1">
                                    <button type="button" aria-label="前のページ" disabled={currentIndex <= 0}
                                        onClick={() => setPage(allowedPages[currentIndex - 1])}
                                        className="flex size-11 items-center justify-center rounded-lg hover:bg-neutral-100 disabled:opacity-30">
                                        <ChevronLeft className="size-5" strokeWidth={1.7} />
                                    </button>
                                    <span className="min-w-16 text-center text-sm tabular-nums">
                                        <span className="font-medium">{currentPage}</span><span className="text-neutral-400"> / {session.total_pages}</span>
                                    </span>
                                    <button type="button" aria-label="次のページ" disabled={currentIndex >= allowedPages.length - 1}
                                        onClick={() => setPage(allowedPages[currentIndex + 1])}
                                        className="flex size-11 items-center justify-center rounded-lg hover:bg-neutral-100 disabled:opacity-30">
                                        <ChevronRight className="size-5" strokeWidth={1.7} />
                                    </button>
                                </div>
                            </div>
                            <div className="mt-2 flex items-center gap-2 text-sm tabular-nums sm:gap-3">
                                {live && <>
                                    <span className="flex min-h-11 items-center gap-1.5 px-1" aria-label={`${stats.participants}人が参加中`}>
                                        <Users className="size-[19px]" strokeWidth={1.7} />{stats.participants}
                                    </span>
                                    <span className="h-4 w-px shrink-0 bg-neutral-200" aria-hidden="true" />
                                </>}
                                <button type="button" aria-label="いいね" aria-pressed={page === currentPage && stats.liked}
                                    disabled={busy || !live} onClick={() => void handleLike()}
                                    className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-1 active:scale-95 disabled:opacity-50">
                                    <Heart strokeWidth={1.7} className={`size-[19px] ${page === currentPage && stats.liked ? "fill-red-500 text-red-500" : ""}`} />
                                    <span>{page === currentPage ? stats.likes : "—"}</span>
                                </button>
                                <button type="button" aria-label="拍手" disabled={busy || !live} onClick={() => void handleClap()}
                                    className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-1 active:scale-95 disabled:opacity-50">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-[19px]" aria-hidden="true">
                                        <path d="m8 13-3-4a1.5 1.5 0 0 1 2.4-1.8l4 4.8-3-6a1.5 1.5 0 0 1 2.7-1.3l3 6-1-5a1.5 1.5 0 0 1 3-.5l1.5 8a6 6 0 0 1-11 4l-3-4a1.5 1.5 0 0 1 2.3-1.9L8 14" />
                                        <path d="m19 3 1 2M22 8l-2 1" />
                                    </svg>
                                    <span>{page === currentPage ? stats.claps : "—"}</span>
                                </button>
                                <button type="button" aria-label={bookmarks.includes(currentPage) ? "保存を解除" : "スライドを保存"}
                                    aria-pressed={bookmarks.includes(currentPage)} disabled={busy} onClick={() => void handleBookmark()}
                                    className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-lg active:scale-95 disabled:opacity-50">
                                    <Bookmark strokeWidth={1.7} className={`size-[19px] ${bookmarks.includes(currentPage) ? "fill-current" : ""}`} />
                                </button>
                            </div>
                            <div className="flex min-h-11 items-center justify-center">
                                {live && currentPage !== session.current_page && (
                                    <Button variant="outline" size="sm" onClick={() => setPage(session.current_page)}>
                                        発表者のページに戻る
                                    </Button>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="rounded-xl border border-neutral-200 p-8 text-center">
                            <p className="font-medium">{ended ? "発表は終了しました" : "発表の開始をお待ちください"}</p>
                            <p className="mt-3 text-sm text-neutral-500">{ended ? "この資料は公開されていません。" : "現在閲覧できる資料はありません。"}</p>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}
