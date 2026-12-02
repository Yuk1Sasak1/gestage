
import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"

export function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      navigate("/present")
    } catch (error) {
      console.error(error)
      setError("ログインできませんでした。入力内容やメール認証を確認してください。")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setLoading(true)
    setError("")

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/library`,
        },
      })

      if (error) throw error
    } catch (error) {
      console.error(error)
      setError("Googleログインに失敗しました。")
      setLoading(false)
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-white px-6 py-16 text-black">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold tracking-tight">
          ログイン
        </h1>

        <p className="mt-2 text-sm text-neutral-500">
          GESTAGEへようこそ。
        </p>

        <Button
          variant="outline"
          className="mt-8 w-full"
          disabled={loading}
          onClick={handleGoogleLogin}
        >
          Googleでログイン
        </Button>

        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-neutral-200" />
          <span className="text-xs text-neutral-400">
            または
          </span>
          <div className="h-px flex-1 bg-neutral-200" />
        </div>

        <form
          onSubmit={handleLogin}
          className="space-y-4"
        >
          <div>
            <label htmlFor="email" className="text-sm font-medium">
              メールアドレス
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-lg border px-3 py-2.5 text-sm"
              placeholder="example@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium">
              パスワード
            </label>

            <div className="relative mt-2">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border px-3 py-2.5 pr-10 text-sm"
              />

              <button
                type="button"
                aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
              >
                {showPassword
                  ? <EyeOff className="size-4" />
                  : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-xs text-neutral-500 hover:underline"
            >
              パスワードをお忘れですか？
            </Link>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !email || !password}
          >
            {loading ? "処理中..." : "ログイン"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          アカウントをお持ちでない方は{" "}
          <Link to="/register" className="font-medium text-black hover:underline">
            新規登録
          </Link>
        </p>
      </div>
    </main>
  )
}
