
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
        <main className="flex flex-1 items-center justify-center bg-white px-6 py-16 text-black">
            <div className="w-full max-w-sm">
                <h1 className="text-3xl font-bold">
                    新しいパスワード
                </h1>

                {authLoading ? (
                    <p className="mt-6">認証情報を確認中...</p>
                ) : !user ? (
                    <div className="mt-6">
                        <p className="text-sm text-red-600">
                            有効な認証情報がありません。
                        </p>

                        <Link
                            to="/forgot-password"
                            className="mt-4 block text-sm underline"
                        >
                            再設定メールを送信する
                        </Link>
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="mt-8 space-y-4"
                    >
                        <label htmlFor="password" className="text-sm">
                            新しいパスワード
                        </label>

                        <input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            minLength={8}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-lg border p-3 text-sm"
                        />

                        <label htmlFor="confirm" className="text-sm">
                            パスワード（確認）
                        </label>

                        <input
                            id="confirm"
                            type="password"
                            autoComplete="new-password"
                            required
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            className="w-full rounded-lg border p-3 text-sm"
                        />

                        {error && (
                            <p role="alert" className="text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={
                                loading ||
                                password.length < 8 ||
                                password !== confirm
                            }
                        >
                            {loading ? "変更中..." : "パスワードを変更"}
                        </Button>
                    </form>
                )}
            </div>
        </main>
    )
}
