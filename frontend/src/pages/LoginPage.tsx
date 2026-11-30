
import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <main className="flex-1 flex flex-col items-center justify-center bg-white px-6 py-16 text-black">

      <div className="w-full max-w-sm">

        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            おかえりなさい。
          </h1>

          <p className="mt-3 text-sm text-neutral-500">
            アカウントにログインしてください。
          </p>
        </div>

        <Button
          variant="outline"
          size="lg"
          className="mt-8 w-full"
          disabled
        >
          Googleでログイン
        </Button>

        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-neutral-200" />
          <span className="text-xs text-neutral-500">
            または
          </span>
          <div className="h-px flex-1 bg-neutral-200" />
        </div>

        <form
          className="space-y-5"
          onSubmit={(e) => e.preventDefault()}
        >
          <div>
            <label htmlFor="email" className="text-sm font-medium">
              メールアドレス
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              required
              className="mt-2 h-11 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2 focus:ring-neutral-300"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium">
                パスワード
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-neutral-500 hover:text-black"
              >
                パスワードを忘れた場合
              </Link>
            </div>

            <div className="relative mt-2">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="パスワードを入力"
                required
                className="h-11 w-full rounded-lg border pl-3 pr-12 text-sm outline-none focus:ring-2 focus:ring-neutral-300"
              />

              <button
                type="button"
                aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled>
            ログイン
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          アカウントをお持ちでない方は{" "}
          <Link to="/register" className="font-medium text-black underline">
            新規登録
          </Link>
        </p>

        <Link
          to="/"
          className="mt-8 flex items-center justify-center gap-2 text-sm text-neutral-500 hover:text-black"
        >
          <ArrowLeft className="size-4" />
          ホームに戻る
        </Link>

      </div >

    </main >
  )
}
