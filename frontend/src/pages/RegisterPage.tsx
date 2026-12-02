
import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"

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
        <main className="flex flex-1 items-center justify-center bg-white px-6 py-16 text-black">
            <div className="w-full max-w-sm">
                <h1 className="text-3xl font-bold tracking-tight">
                    新規登録
                </h1>

                <p className="mt-2 text-sm text-neutral-500">
                    GESTAGEを始めましょう。
                </p>

                {success ? (
                    <div className="mt-8 rounded-xl border bg-neutral-50 p-5">
                        <h2 className="font-semibold">
                            メールをご確認ください
                        </h2>
                        <p className="mt-2 text-sm text-neutral-500">
                            確認メールに記載されたリンクから登録を完了してください。
                        </p>
                        <Link to="/login" className="mt-4 block text-sm underline">
                            ログイン画面に戻る
                        </Link>
                    </div>
                ) : (
                    <>
                        <Button
                            variant="outline"
                            className="mt-8 w-full"
                            disabled={loading}
                            onClick={handleGoogle}
                        >
                            Googleで登録
                        </Button>

                        <div className="my-6 text-center text-xs text-neutral-400">
                            または
                        </div>

                        <form onSubmit={handleRegister} className="space-y-4">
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
                                />
                            </div>

                            <div>
                                <label htmlFor="password" className="text-sm font-medium">
                                    パスワード
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="mt-2 w-full rounded-lg border px-3 py-2.5 text-sm"
                                />
                                <p className="mt-1 text-xs text-neutral-400">
                                    8文字以上
                                </p>
                            </div>

                            <div>
                                <label htmlFor="confirm-password" className="text-sm font-medium">
                                    パスワード（確認）
                                </label>
                                <input
                                    id="confirm-password"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="mt-2 w-full rounded-lg border px-3 py-2.5 text-sm"
                                />
                            </div>

                            {error && (
                                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {error}
                                </p>
                            )}

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={
                                    loading ||
                                    !email ||
                                    password.length < 8 ||
                                    password !== confirmPassword
                                }
                            >
                                {loading ? "登録中..." : "アカウントを作成"}
                            </Button>
                        </form>
                    </>
                )}

                <p className="mt-6 text-center text-sm text-neutral-500">
                    アカウントをお持ちの方は{" "}
                    <Link to="/login" className="font-medium text-black hover:underline">
                        ログイン
                    </Link>
                </p>
            </div>
        </main>
    )
}
