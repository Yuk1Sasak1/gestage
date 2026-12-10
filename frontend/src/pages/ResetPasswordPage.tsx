import { AuthLayout, AuthInput } from "@/components/auth/AuthLayout"
import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"

export function ResetPasswordPage() {
    const navigate = useNavigate()
    const { user, loading: authLoading } = useAuth()

    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()

        if (!user || password.length < 8 || password !== confirm) {
            return
        }

        setLoading(true)
        setError("")

        try {
            const { error } = await supabase.auth.updateUser({
                password,
            })

            if (error) throw error

            const { error: logoutError } =
                await supabase.auth.signOut()

            if (logoutError) throw logoutError

            navigate("/login", { replace: true })
        } catch (error) {
            console.error(error)
            setError("パスワードを変更できませんでした。")
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout>
            <h2 className="text-center text-sm font-medium">新しいパスワード</h2>
            {authLoading ? <p role="status" className="text-center text-sm text-neutral-600">認証情報を確認中...</p> : !user ? <div className="space-y-3 text-center">
                <p role="alert" className="text-sm text-red-600">有効な認証情報がありません。</p>
                <Link to="/forgot-password" className="text-xs text-neutral-600 hover:underline">再設定メールを送信する</Link>
            </div> : <form onSubmit={handleSubmit} className="space-y-2">
                <AuthInput id="password" label="新しいパスワード（8文字以上）" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} />
                <AuthInput id="confirm" label="パスワード（確認）" type="password" autoComplete="new-password"  required value={confirm} onChange={e => setConfirm(e.target.value)} />
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <Button type="submit" className="min-h-12 w-full rounded-md bg-neutral-900 text-white hover:bg-neutral-800" disabled={loading || password.length < 8 || password !== confirm}>{loading ? "変更中..." : "パスワードを変更"}</Button>
            </form>}
        </AuthLayout>
    )
}
