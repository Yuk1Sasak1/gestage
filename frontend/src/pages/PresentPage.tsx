import { useState, useRef } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, FileUp, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { DragEvent } from "react"
import { PdfViewer } from "@/components/presentation/PdfViewer"

const MAX_FILE_SIZE = 50 * 1024 * 1024

export function PresentPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const handleFile = (selectedFile: File) => {
    setError("")

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setError("PDFファイルを選択してください。")
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("ファイルサイズは50MB以下にしてください。")
      return
    }

    if (selectedFile.size === 0) {
      setError("空のファイルは読み込めません。")
      return
    }

    setFile(selectedFile)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)

    const droppedFile = e.dataTransfer.files[0]

    if (droppedFile) {
      handleFile(droppedFile)
    }
  }

  if (file) {
    return (
      <main className="flex-1 bg-white px-6 py-8 text-black">
        <div className="mx-auto max-w-6xl">

          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="truncate text-sm font-medium">
              {file.name}
            </p>

            <Button
              variant="outline"
              onClick={() => {
                setFile(null)
                setError("")
              }}
            >
              資料を変更
            </Button>
          </div>

          <PdfViewer file={file} />

        </div>
      </main>
    )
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
                handleFile(selectedFile)
              }
              e.target.value = ""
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
            対応形式：PDF(最大50MB)
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 w-full rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

        </div>

      </div>
    </main>
  )
}