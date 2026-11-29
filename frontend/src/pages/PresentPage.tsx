
import { Link } from "react-router-dom"
import { ArrowLeft, FileUp, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"

export function PresentPage() {
  return (
    <main className="flex-1 bg-white text-black px-6 py-16">
      <div className="mx-auto max-w-4xl">

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-black"
        >
          <ArrowLeft className="size-4" />
          ホームに戻る
        </Link>

        <h1 className="mt-8 text-3xl md:text-4xl font-bold tracking-tight">
          発表を始める
        </h1>

        <p className="mt-3 text-neutral-500">
          プレゼンテーション資料をアップロードしてください。
        </p>

        <div className="mt-10 flex flex-col items-center rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 px-6 py-16 text-center">

          <div className="flex size-16 items-center justify-center rounded-xl bg-neutral-100">
            <FileUp className="size-8" />
          </div>

          <h2 className="mt-6 text-xl font-semibold">
            PDFファイルをアップロード
          </h2>

          <p className="mt-3 text-sm text-neutral-500">
            ドラッグ＆ドロップ、またはファイルを選択
          </p>

          <Button size="lg" className="mt-6">
            <Upload className="size-4" />
            ファイルを選択
          </Button>

          <p className="mt-4 text-xs text-neutral-400">
            対応形式：PDF
          </p>

        </div>

      </div>
    </main>
  )
}
