
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"

export function Header() {
    const navigate = useNavigate()
    return (
        <header className="border-b bg-white">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

                <a href="/" className="text-2xl font-bold tracking-tight">
                    gestage.
                </a>

                <nav className="flex items-center gap-3">
                    <Button variant="ghost" onClick={() => navigate("/login")}>
                        ログイン
                    </Button>
                    <Button onClick={() => navigate("/register")}>
                        新規登録
                    </Button>
                </nav>

            </div>
        </header>
    )
}
