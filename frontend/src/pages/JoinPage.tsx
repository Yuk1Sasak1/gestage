
import { useState } from "react"
import { Link } from "react-router-dom"
import { Users, ArrowRight, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export function JoinPage() {
  const [code, setCode] = useState("")

  return (
    <main className="flex-1 flex flex-col items-center justify-center bg-white px-6 py-16 text-black">

      <div className="flex size-16 items-center justify-center rounded-2xl bg-neutral-100">
        <Users className="size-8" />
      </div>

      <h1 className="mt-6 text-3xl font-bold tracking-tight">
        発表に参加
      </h1>

      <p className="mt-3 text-center text-sm text-neutral-500">
        発表者から共有された参加コードを入力してください。
      </p>

      <div className="mt-8 w-full max-w-sm rounded-2xl border p-6">

        <label htmlFor="join-code" className="text-sm font-medium">
          参加コード
        </label>

        <input
          id="join-code"
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
          value={code}
          onChange={(e) =>
            setCode(e.target.value.replace(/[^0-9]/g, ""))
          }
          className="mt-3 h-14 w-full rounded-lg border text-center text-2xl tracking-[0.3em] outline-none focus:ring-2 focus:ring-neutral-300"
        />

        <Button
          size="lg"
          className="mt-4 w-full"
          disabled={code.length !== 6}
        >
          参加する
          <ArrowRight className="size-4" />
        </Button>

        <p className="mt-4 text-center text-xs text-neutral-500">
          アカウント登録は不要です
        </p>

      </div>

      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-black"
      >
        <ArrowLeft className="size-4" />
        ホームに戻る
      </Link>

    </main>
  )
}
