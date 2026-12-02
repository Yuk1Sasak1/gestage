
import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"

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
        <main className="flex flex-1 items-center justify-center bg-white px-6 py-16 text-black">
            <div className="w-full max-w-sm">
                <h1 className="text-3xl font-bold">
                    パスワード再設定
                </h1>

                {sent ? (
                    <p className="mt-6 rounded-lg border p-4 text-sm">
                        登録済みのメールアドレスであれば、再設定用のメールが届きます。
                    </p>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="mt-8 space-y-4"
                    >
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
                            disabled={loading || !email}
                        >
                            {loading ? "送信中..." : "再設定メールを送信"}
                        </Button>
                    </form>
                )}

                <Link
                    to="/login"
                    className="mt-6 block text-center text-sm underline"
                >
                    ログイン画面に戻る
                </Link>
            </div>
        </main>
    )
}
