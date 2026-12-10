
import { useState } from "react"
import type { FormEvent } from "react"
import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom"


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
      <div className="w-full max-w-[300px]">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            発表に参加
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            6桁の参加コードを入力
          </p>
        </div>

        <form onSubmit={handleJoin} className="space-y-3">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label="参加コード"
            maxLength={6}
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="000000"
            className="h-16 w-full rounded-lg bg-neutral-100 px-4 text-center text-2xl font-semibold tabular-nums tracking-[0.3em] outline-none placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-400"
          />

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="h-12 w-full rounded-lg bg-black text-white hover:bg-neutral-800"
            disabled={loading || code.length !== 6}
          >
            {loading ? "参加中..." : "参加する"}
          </Button>
        </form>

        <Link
          to="/"
          className="mt-6 block text-center text-xs text-neutral-500 hover:underline"
        >
          ホームに戻る
        </Link>
      </div>
    </main>
  )
}