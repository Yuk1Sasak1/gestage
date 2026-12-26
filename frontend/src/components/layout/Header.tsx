
import { BrandLogo } from "@/components/layout/BrandLogo"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"

export function Header() {
    const { user, loading } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut()

        if (error) {
            console.error(error)
            window.alert("ログアウトに失敗しました。")
            return
        }

        navigate("/")
    }

    return (
        <header className="border-b bg-white text-black">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                <Link
                    to="/"
                    className="shrink-0"
                >
                    <BrandLogo className="h-8 w-auto sm:h-9" />
                </Link>

                {!loading && (
                    <div className="flex items-center gap-3">
                        {user && !user.is_anonymous ? (
                            <>
                                <Button
                                    variant="ghost"
                                    onClick={() => navigate("/library")}
                                >
                                    マイ資料
                                </Button>

                                <Button
                                    variant="outline"
                                    onClick={() => void handleLogout()}
                                >
                                    ログアウト
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button
                                    variant="ghost"
                                    onClick={() => navigate("/login")}
                                >
                                    ログイン
                                </Button>

                                <Button
                                    onClick={() => navigate("/register")}
                                >
                                    新規登録
                                </Button>
                            </>
                        )}
                    </div>
                )}
            </div>
        </header>
    )
}
