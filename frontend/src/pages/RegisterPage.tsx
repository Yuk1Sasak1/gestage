import { AuthLayout, AuthInput, GoogleLogo } from "@/components/auth/AuthLayout"
import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { getCaptchaToken } from "@/lib/turnstile"

export function RegisterPage() {
    const navigate = useNavigate()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState(false)

    const handleRegister = async (e: FormEvent) => {
        e.preventDefault()
        setError("")

        if (password.length < 8) {
            setError("パスワードは8文字以上にしてください。")
            return
        }

        if (password !== confirmPassword) {
            setError("パスワードが一致しません。")
            return
        }

        setLoading(true)

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    captchaToken: await getCaptchaToken(),
                    emailRedirectTo: `${window.location.origin}/library`,
                },
            })

            if (error) throw error

            if (data.session) {
                navigate("/present")
            } else {
                setSuccess(true)
            }
        } catch (error) {
            console.error(error)
            setError("登録に失敗しました。入力内容を確認してください。")
        } finally {
            setLoading(false)
        }
    }

    const handleGoogle = async () => {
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
            setError("Google認証に失敗しました。")
            setLoading(false)
        }
    }

    return (
        <AuthLayout>
            {success ? <div className="space-y-3 text-center text-sm">
                <h2 className="font-semibold">メールをご確認ください</h2>
                <p role="status" className="text-neutral-600">確認メールに記載されたリンクから登録を完了してください。</p>
                <Link to="/login" className="text-xs text-neutral-600 hover:underline">ログイン画面に戻る</Link>
            </div> : <>
                <form onSubmit={handleRegister} className="space-y-2">
                    <AuthInput id="email" label="メールアドレス" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
                    <AuthInput id="password" label="パスワード（8文字以上）" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} />
                    <AuthInput id="confirm-password" label="パスワード（確認）" type="password" autoComplete="new-password"  required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                    <Button type="submit" className="min-h-12 w-full rounded-md bg-neutral-900 text-white hover:bg-neutral-800" disabled={loading || !email || password.length < 8 || password !== confirmPassword}>{loading ? "登録中..." : "新規登録"}</Button>
                </form>
                <Button type="button" variant="outline" className="min-h-12 w-full rounded-md border-neutral-200 bg-white text-black hover:bg-neutral-50" disabled={loading} onClick={handleGoogle}><GoogleLogo />Googleで続ける</Button>
                <div className="text-center"><Link to="/login" className="text-xs text-neutral-600 hover:underline">ログイン</Link></div>
            </>}
        </AuthLayout>
    )
}
