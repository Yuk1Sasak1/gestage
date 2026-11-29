
import { Button } from "@/components/ui/button"

export function Header() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

        <a href="/" className="text-2xl font-bold tracking-tight">
          gestage.
        </a>

        <nav className="flex items-center gap-3">
          <Button variant="ghost">ログイン</Button>
          <Button>新規登録</Button>
        </nav>

      </div>
    </header>
  )
}
