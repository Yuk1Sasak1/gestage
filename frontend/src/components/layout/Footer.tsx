import { BrandLogo } from "@/components/layout/BrandLogo"
import { Link } from "react-router-dom"

export function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-2 px-6 py-3">
        <BrandLogo className="h-6 w-auto" />

        <Link to="/privacy" className="text-xs text-gray-600 hover:underline">プライバシーポリシー</Link>
        <p className="text-sm text-gray-500">
          © {new Date().getFullYear()} GESTAGE
        </p>
      </div>
    </footer>
  )
}