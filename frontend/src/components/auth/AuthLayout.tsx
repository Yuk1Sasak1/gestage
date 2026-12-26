import { BrandLogo } from "@/components/layout/BrandLogo"
import { useState } from "react"
import type { ComponentProps, ReactNode } from "react"
import { Eye, EyeOff } from "lucide-react"

export function AuthLayout({ children }: { children: ReactNode }) {
    return <main className="flex flex-1 items-center justify-center bg-white px-6 py-16 text-black">
        <div className="w-full max-w-[290px] space-y-4">
            <h1 className="mb-8 text-center">
                <BrandLogo className="mx-auto h-10 w-auto" />
            </h1>
            {children}
        </div>
    </main>
}

export function AuthInput({ label, ...props }: ComponentProps<"input"> & { label: string }) {
    const [visible, setVisible] = useState(false)
    const password = props.type === "password"
    return <div className="relative">
        <input {...props} aria-label={label} placeholder={label} type={password && visible ? "text" : props.type}
            className={`min-h-12 w-full rounded-md bg-neutral-100 px-3 py-3 text-base placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 ${password ? "pr-12" : ""}`} />
        {password && <button type="button" aria-label={visible ? "パスワードを隠す" : "パスワードを表示"} aria-pressed={visible} onClick={() => setVisible(v => !v)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-neutral-500 focus-visible:outline-2">
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>}
    </div>
}

export function GoogleLogo() {
    return <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5 shrink-0">
        <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9z" />
        <path fill="#34A853" d="M24 44c5.5 0 10.2-1.8 13.5-4.6l-6.6-5c-1.8 1.2-4.2 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44z" />
        <path fill="#FBBC05" d="M12.6 28a12 12 0 0 1 0-8V14.8H5.8a20 20 0 0 0 0 18.4z" />
        <path fill="#EA4335" d="M24 11.6c3 0 5.6 1 7.7 3l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 14.8l6.8 5.2c1.6-4.8 6.1-8.4 11.4-8.4z" />
    </svg>
}
