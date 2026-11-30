
import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"

export function RegisterPage() {
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)

    const isPasswordValid = password.length >= 8
    const isPasswordMatch = password === confirmPassword

    return (
        <main className="flex-1 flex flex-col items-center justify-center bg-white px-6 py-16 text-black">

            <div className="w-full max-w-sm">

                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight">
                        アカウントを作成
                    </h1>

                    <p className="mt-3 text-sm text-neutral-500">
                        新しいプレゼン体験を始めましょう。
                    </p>
                </div>

                <Button
                    variant="outline"
                    size="lg"
                    className="mt-8 w-full"
                    disabled
                >
                    Googleで登録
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
                        <label htmlFor="password" className="text-sm font-medium">
                            パスワード
                        </label>

                        <div className="relative mt-2">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                placeholder="8文字以上のパスワード"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={8}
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

                        {password.length > 0 && !isPasswordValid && (
                            <p className="mt-2 text-xs text-red-500">
                                パスワードは8文字以上にしてください。
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="confirm-password" className="text-sm font-medium">
                            パスワード（確認）
                        </label>

                        <input
                            id="confirm-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            placeholder="パスワードを再入力"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="mt-2 h-11 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2 focus:ring-neutral-300"
                        />

                        {confirmPassword.length > 0 && !isPasswordMatch && (
                            <p className="mt-2 text-xs text-red-500">
                                パスワードが一致していません。
                            </p>
                        )}
                    </div>

                    <Button
                        type="submit"
                        size="lg"
                        className="w-full"
                        disabled
                    >
                        アカウントを作成
                    </Button>
                </form>

                <p className="mt-6 text-center text-sm text-neutral-500">
                    すでにアカウントをお持ちの方は{" "}
                    <Link to="/login" className="font-medium text-black underline">
                        ログイン
                    </Link>
                </p>

                <Link
                    to="/"
                    className="mt-8 flex items-center justify-center gap-2 text-sm text-neutral-500 hover:text-black"
                >
                    <ArrowLeft className="size-4" />
                    ホームに戻る
                </Link>

            </div>

        </main>
    )
}
