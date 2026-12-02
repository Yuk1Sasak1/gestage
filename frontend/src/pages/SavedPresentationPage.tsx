
import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft } from "lucide-react"

import { PdfViewer } from "@/components/presentation/PdfViewer"

import {
    getPresentation,
    loadPresentation,
} from "@/lib/presentations"

import type { Presentation } from "@/lib/presentations"

export function SavedPresentationPage() {
    const { id } = useParams()

    const [data, setData] = useState<{
        presentation: Presentation
        file: File
    } | null>(null)

    const [error, setError] = useState("")

    useEffect(() => {
        if (!id) return

        let cancelled = false

        const load = async () => {
            try {
                const presentation = await getPresentation(id)
                const file = await loadPresentation(presentation)

                if (!cancelled) {
                    setData({ presentation, file })
                }
            } catch (error) {
                console.error(error)

                if (!cancelled) {
                    setError("資料を読み込めませんでした。")
                }
            }
        }

        void load()

        return () => {
            cancelled = true
        }
    }, [id])

    return (
        <main className="flex-1 bg-white px-6 py-8 text-black">
            <div className="mx-auto max-w-6xl">
                <Link
                    to="/library"
                    className="inline-flex items-center gap-2 text-sm text-neutral-500"
                >
                    <ArrowLeft className="size-4" />
                    マイ資料に戻る
                </Link>

                {error ? (
                    <p role="alert" className="mt-6 text-red-600">
                        {error}
                    </p>
                ) : data ? (
                    <div className="mt-6">
                        <p className="mb-4 text-sm font-medium">
                            {data.presentation.title}
                        </p>

                        <PdfViewer
                            key={id}
                            file={data.file}
                            presentation={data.presentation}
                        />
                    </div>
                ) : (
                    <p className="mt-6 text-sm text-neutral-500">
                        資料を読み込み中...
                    </p>
                )}
            </div>
        </main>
    )
}
