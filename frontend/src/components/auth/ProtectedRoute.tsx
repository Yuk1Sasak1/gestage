import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"

export function ProtectedRoute({
    children,
}: {
    children: ReactNode
}) {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <main className="flex-1 p-10 text-center">
                読み込み中...
            </main>
        )
    }

    if (!user || user.is_anonymous) {
        return <Navigate to="/login" replace />
    }

    return <>{children}</>
}