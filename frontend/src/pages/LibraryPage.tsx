
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { FileText, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    listPresentations,
    deletePresentation,
} from "@/lib/presentations"

import type { Presentation } from "@/lib/presentations"

export function LibraryPage() {
    const [items, setItems] = useState<Presentation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [deletingId, setDeletingId] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false

        const load = async () => {
            try {
                const data = await listPresentations()

                if (!cancelled) {
                    setItems(data)
                }
            } catch (error) {
                console.error(error)

                if (!cancelled) {
                    setError("資料の取得に失敗しました。")
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        void load()

        return () => {
            cancelled = true
        }
    }, [])

    const handleDelete = async (item: Presentation) => {
        if (!window.confirm(`${item.title} を削除しますか？`)) {
            return
        }

        setDeletingId(item.id)
        setError("")

        try {
            await deletePresentation(item)

            setItems((previous) =>
                previous.filter((value) => value.id !== item.id)
            )
        } catch (error) {
            console.error(error)
            setError("資料の削除に失敗しました。")
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <main className="flex-1 bg-white px-6 py-16 text-black">
            <div className="mx-auto max-w-6xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            マイ資料
                        </h1>

                        <p className="mt-2 text-sm text-neutral-500">
                            保存したプレゼンテーションを管理できます。
                        </p>
                    </div>

                    <Link
                        to="/present"
                        className="inline-flex items-center gap-2 rounded-lg bg-black px-4 py-3 text-sm text-white"
                    >
                        <Plus className="size-4" />
                        新しい発表
                    </Link>
                </div>

                {error && (
                    <p role="alert" className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {loading && (
                    <p className="mt-10 text-sm text-neutral-500">
                        読み込み中...
                    </p>
                )}

                {!loading && items.length === 0 && (
                    <div className="mt-10 rounded-xl border border-dashed p-16 text-center">
                        <FileText className="mx-auto size-10 text-neutral-400" />

                        <p className="mt-4 font-medium">
                            保存された資料はありません
                        </p>

                        <Link
                            to="/present"
                            className="mt-4 inline-block text-sm underline"
                        >
                            新しい資料を追加
                        </Link>
                    </div>
                )}

                <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                        <article
                            key={item.id}
                            className="overflow-hidden rounded-xl border"
                        >
                            <div className="flex aspect-video items-center justify-center bg-neutral-100">
                                <FileText className="size-12 text-neutral-400" />
                            </div>

                            <div className="p-4">
                                <h2 className="truncate font-medium">
                                    {item.title}
                                </h2>

                                <p className="mt-2 text-xs text-neutral-500">
                                    更新日：
                                    {new Date(item.updated_at).toLocaleDateString("ja-JP")}
                                </p>

                                <div className="mt-4 flex items-center justify-between">
                                    <Link
                                        to={`/present/${item.id}`}
                                        className="rounded-lg bg-black px-4 py-2 text-sm text-white"
                                    >
                                        発表する
                                    </Link>

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="資料を削除"
                                        disabled={deletingId !== null}
                                        onClick={() => void handleDelete(item)}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </main>
    )
}
