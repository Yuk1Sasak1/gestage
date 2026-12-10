import { AuthLayout, AuthInput } from "@/components/auth/AuthLayout"
import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { getCaptchaToken } from "@/lib/turnstile"

export function ForgotPasswordPage() {
    const [email, setEmail] = useState("")
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)
    const [error, setError] = useState("")

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()

        setLoading(true)
        setError("")

        try {
            const { error } =
                await supabase.auth.resetPasswordForEmail(email, {
                    captchaToken: await getCaptchaToken(),
                    redirectTo: `${window.location.origin}/reset-password`,
                })

            if (error) throw error

            setSent(true)
        } catch (error) {
            console.error(error)
            setError("メールを送信できませんでした。")
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout>
            <h2 className="text-center text-sm font-medium">パスワード再設定</h2>
            {sent ? <p role="status" className="text-center text-sm text-neutral-600">登録済みのメールアドレスであれば、再設定用のメールが届きます。</p> : <form onSubmit={handleSubmit} className="space-y-2">
                <AuthInput id="email" label="メールアドレス" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <Button type="submit" className="min-h-12 w-full rounded-md bg-neutral-900 text-white hover:bg-neutral-800" disabled={loading || !email}>{loading ? "送信中..." : "再設定メールを送信"}</Button>
            </form>}
            <div className="text-center"><Link to="/login" className="text-xs text-neutral-600 hover:underline">ログイン画面に戻る</Link></div>
        </AuthLayout>
    )
}
