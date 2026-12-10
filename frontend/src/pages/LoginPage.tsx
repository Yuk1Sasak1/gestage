import { AuthLayout, AuthInput, GoogleLogo } from "@/components/auth/AuthLayout"
import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { getCaptchaToken } from "@/lib/turnstile"

export function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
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
        options: { captchaToken: await getCaptchaToken() },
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
        <AuthLayout>
            <form onSubmit={handleLogin} className="space-y-2">
                <AuthInput id="email" label="メールアドレス" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
                <AuthInput id="password" label="パスワード" type="password" autoComplete="current-password"  required value={password} onChange={e => setPassword(e.target.value)} />
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <Button type="submit" className="min-h-12 w-full rounded-md bg-neutral-900 text-white hover:bg-neutral-800" disabled={loading || !email || !password}>{loading ? "処理中..." : "ログイン"}</Button>
            </form>
            <Button type="button" variant="outline" className="min-h-12 w-full rounded-md border-neutral-200 bg-white text-black hover:bg-neutral-50" disabled={loading} onClick={handleGoogleLogin}><GoogleLogo />Googleで続ける</Button>
            <div className="flex flex-wrap items-center justify-center gap-3">
                <Link to="/forgot-password" className="text-xs text-neutral-600 hover:underline">パスワードを忘れた</Link>
                <span aria-hidden="true" className="text-xs text-neutral-300">|</span>
                <Link to="/register" className="text-xs font-medium hover:underline">新規登録</Link>
            </div>
        </AuthLayout>
    )
}
