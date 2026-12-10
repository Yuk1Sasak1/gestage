import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Ellipsis, Plus, Search, Trash2 } from "lucide-react"
import { LibraryThumbnail } from "@/components/presentation/LibraryThumbnail"
import { listPresentations, deletePresentation } from "@/lib/presentations"
import type { Presentation } from "@/lib/presentations"

export function LibraryPage() {
    const [items, setItems] = useState<Presentation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [query, setQuery] = useState("")
    const [sort, setSort] = useState("new")
    useEffect(() => {
        let cancelled = false
        listPresentations().then(data => { if (!cancelled) setItems(data) })
            .catch(() => { if (!cancelled) setError("資料の取得に失敗しました。") })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [])
    const handleDelete = async (item: Presentation) => {
        if (deletingId || !window.confirm(`${item.title} を削除しますか？`)) return
        setDeletingId(item.id)
        setError("")
        try {
            await deletePresentation(item)
            setItems(previous => previous.filter(value => value.id !== item.id))
        } catch {
            setError("資料の削除に失敗しました。")
        } finally { setDeletingId(null) }
    }
    const normalized = query.normalize("NFKC").trim().toLocaleLowerCase("ja")
    const visible = items.filter(item => item.title.normalize("NFKC").toLocaleLowerCase("ja").includes(normalized))
        .sort((a, b) => sort === "name" ? a.title.localeCompare(b.title, "ja") : sort === "old" ? a.updated_at.localeCompare(b.updated_at) : b.updated_at.localeCompare(a.updated_at))
    return <main className="flex-1 bg-white px-6 py-16 text-black">
        <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-bold tracking-tight">マイ資料</h1>
                <Link to="/present" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-black px-4 py-3 text-sm text-white"><Plus className="size-4" />新しい発表</Link>
            </div>
            <div className="my-7 flex flex-wrap gap-3">
                <label className="flex min-w-0 basis-full items-center gap-3 rounded-lg bg-neutral-100 px-3 sm:flex-1 sm:basis-auto">
                    <Search className="size-4 shrink-0 text-neutral-500" />
                    <input type="search" aria-label="資料名で検索" placeholder="資料名で検索" value={query} onChange={event => setQuery(event.target.value)} className="min-h-11 min-w-0 flex-1 bg-transparent py-3 text-base" />
                </label>
                <select aria-label="資料の並べ替え" value={sort} onChange={event => setSort(event.target.value)} className="min-h-11 max-w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm">
                    <option value="new">更新が新しい順</option><option value="old">更新が古い順</option><option value="name">名前順</option>
                </select>
            </div>
            {error && <p role="alert" className="mb-6 text-sm text-red-600">{error}</p>}
            {loading && <p role="status" className="py-10 text-sm text-neutral-500">読み込み中...</p>}
            {!loading && !error && visible.length === 0 && <div role="status" className="py-16 text-center text-sm text-neutral-500">
                <p>{items.length ? "一致する資料がありません" : "保存された資料はありません"}</p>
                {!items.length && <Link to="/present" className="mt-4 inline-block underline">新しい資料を追加</Link>}
            </div>}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map(item => <article key={item.id} className="min-w-0">
                    <LibraryThumbnail item={item} />
                    <h2 className="mt-4 truncate font-medium" title={item.title}>{item.title}</h2>
                    <p className="mt-2 text-xs text-neutral-500">更新日：{new Date(item.updated_at).toLocaleDateString("ja-JP")}</p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                        <Link to={`/present/${item.id}`} className="inline-flex min-h-11 items-center rounded-lg bg-neutral-100 px-4 py-2 text-sm">発表する</Link>
                        <details className="relative" onKeyDown={event => { if (event.key === "Escape") event.currentTarget.open = false }}>
                            <summary aria-label={`${item.title} のその他の操作`} className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg hover:bg-neutral-100 [&::-webkit-details-marker]:hidden"><Ellipsis className="size-5" /></summary>
                            <div className="absolute bottom-full right-0 z-10 mb-1 rounded-lg border border-neutral-200 bg-white p-1 shadow-sm">
                                <button type="button" disabled={deletingId !== null} onClick={event => { const details = event.currentTarget.closest("details"); if (details) details.open = false; void handleDelete(item) }} className="flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md px-4 text-sm hover:bg-neutral-100 disabled:opacity-50"><Trash2 className="size-4" />削除</button>
                            </div>
                        </details>
                    </div>
                </article>)}
            </div>
        </div>
    </main>
}
