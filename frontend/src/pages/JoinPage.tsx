
import { useState } from "react"
import type { FormEvent } from "react"
import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { joinSession } from "@/lib/sessions"

export function JoinPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [code, setCode] = useState(
    (searchParams.get("code") ?? "")
      .replace(/\D/g, "")
      .slice(0, 6)
  )

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleJoin = async (e: FormEvent) => {
    e.preventDefault()

    if (code.length !== 6 || loading) return

    setLoading(true)
    setError("")

    try {
      const session = await joinSession(code)

      navigate(`/audience/${session.id}`)
    } catch (error) {
      console.error(error)

      setError(
        error instanceof Error
          ? error.message
          : JSON.stringify(error)
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-white px-6 py-16 text-black">

      <div className="w-full max-w-sm">

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-neutral-500"
        >
          <ArrowLeft className="size-4" />
          ホームに戻る
        </Link>

        <h1 className="mt-8 text-3xl font-bold tracking-tight">
          発表に参加
        </h1>

        <p className="mt-3 text-sm text-neutral-500">
          発表者から共有された6桁のコードを入力してください。
        </p>

        <form
          onSubmit={handleJoin}
          className="mt-8 space-y-5"
        >
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label="参加コード"
            maxLength={6}
            value={code}
            onChange={(e) =>
              setCode(
                e.target.value.replace(/\D/g, "")
              )
            }
            placeholder="000000"
            className="w-full rounded-xl border p-4 text-center text-3xl font-bold tracking-[0.3em] outline-none focus:border-black"
          />

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="h-12 w-full"
            disabled={loading || code.length !== 6}
          >
            {loading ? "参加中..." : "発表に参加する"}
          </Button>

        </form>

        <p className="mt-6 text-center text-xs text-neutral-400">
          アカウント登録は不要です。
        </p>

      </div>
    </main>
  )
}
