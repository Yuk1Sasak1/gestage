import { useState, useRef } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, FileUp, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { DragEvent } from "react"

export function PresentPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)

    const droppedFile = e.dataTransfer.files[0]

    if (droppedFile) {
      setFile(droppedFile)
    }
  }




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

        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsDragging(false)
            }
          }}
          onDrop={handleDrop}
          className={`mt-10 flex flex-col items-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-colors ${isDragging
            ? "border-black bg-neutral-200"
            : "border-neutral-200 bg-neutral-50"
            }`}
        >
          <div className="flex size-16 items-center justify-center rounded-xl bg-neutral-100">
            <FileUp className="size-8" />
          </div>

          <h2 className="mt-6 text-xl font-semibold">
            {isDragging
              ? "ここにファイルをドロップ"
              : "ファイルをアップロード"
            }
          </h2>

          <p className="mt-3 text-sm text-neutral-500">
            ドラッグ＆ドロップ、またはファイルを選択
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              const selectedFile = e.target.files?.[0]
              if (selectedFile) {
                setFile(selectedFile)
              }
            }}
          />

          <Button
            size="lg"
            className="mt-6"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="size-4" />
            ファイルを選択
          </Button>

          <p className="mt-4 text-xs text-neutral-400">
            対応形式：PDF
          </p>

          {file && (
            <div className="mt-6 w-full rounded-lg border bg-white p-4">
              <p className="text-sm font-medium break-all">
                {file.name}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                ファイルを選択しました
              </p>
            </div>
          )}

        </div>

      </div>
    </main>
  )
}
