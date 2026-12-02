
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"

export function LibraryPage() {
    const { user, loading } = useAuth()
    const navigate = useNavigate()
    const [error, setError] = useState("")

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut()

        if (error) {
            setError("ログアウトに失敗しました。")
            return
        }

        navigate("/login")
    }

    if (loading) {
        return <main className="flex-1 p-10">読み込み中...</main>
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    return (
        <main className="flex-1 bg-white px-6 py-16 text-black">
            <div className="mx-auto max-w-5xl">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold">マイ資料</h1>

                    <Button variant="outline" onClick={handleLogout}>
                        ログアウト
                    </Button>
                </div>

                <p className="mt-3 text-sm text-neutral-500">
                    {user.email}
                </p>

                {error && <p role="alert">{error}</p>}

                <div className="mt-10 rounded-xl border border-dashed p-12 text-center">
                    <p className="text-neutral-500">
                        新しい発表を始めましょう。
                    </p>

                    <Link to="/present" className="mt-4 inline-block rounded-lg bg-black px-5 py-3 text-sm text-white">
                        新しい発表
                    </Link>
                </div>
            </div>
        </main>
    )
}
