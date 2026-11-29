export function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <span className="font-semibold tracking-tight">
          gestage.
        </span>

        <p className="text-sm text-gray-500">
          © {new Date().getFullYear()} GESTAGE
        </p>
      </div>
    </footer>
  )
}