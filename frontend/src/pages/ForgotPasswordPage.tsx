
import { Link } from "react-router-dom"
import { ArrowLeft, KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ForgotPasswordPage() {
    return (
        <main className="flex-1 flex flex-col items-center justify-center bg-white px-6 py-16 text-black">
            <div className="w-full max-w-sm">

                <div className="flex flex-col items-center text-center">
                    <div className="flex size-16 items-center justify-center rounded-2xl bg-neutral-100">
                        <KeyRound className="size-8" />
                    </div>

                    <h1 className="mt-6 text-3xl font-bold tracking-tight">
                        パスワードを再設定
                    </h1>

                    <p className="mt-3 text-sm text-neutral-500">
                        登録したメールアドレスに再設定用のリンクを送信します。
                    </p>
                </div>

                <form
                    className="mt-8 space-y-5"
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

                    <Button
                        type="submit"
                        size="lg"
                        className="w-full"
                        disabled
                    >
                        再設定リンクを送信
                    </Button>
                </form>

                <Link
                    to="/login"
                    className="mt-8 flex items-center justify-center gap-2 text-sm text-neutral-500 hover:text-black"
                >
                    <ArrowLeft className="size-4" />
                    ログイン画面に戻る
                </Link>

            </div>
        </main>
    )
}
