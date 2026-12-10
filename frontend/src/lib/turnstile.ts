import { runCaptchaChallenge } from "./captchaChallenge"
import type { TurnstileApi } from "./captchaChallenge"

type TurnstileWindow = Window & { turnstile?: TurnstileApi }

let loading: Promise<TurnstileApi> | undefined

function loadTurnstile(): Promise<TurnstileApi> {
    const browser = window as TurnstileWindow
    if (browser.turnstile) return Promise.resolve(browser.turnstile)
    if (loading) return loading

    const script = document.createElement("script")
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
    script.async = true
    script.defer = true

    loading = new Promise<TurnstileApi>((resolve, reject) => {
        const finish = (api?: TurnstileApi) => {
            clearTimeout(timer)
            script.onload = null
            script.onerror = null
            if (api) resolve(api)
            else {
                script.remove()
                reject(new Error("ボット認証を読み込めませんでした。"))
            }
        }
        const timer = window.setTimeout(() => finish(), 15000)
        script.onload = () => finish(browser.turnstile)
        script.onerror = () => finish()
        document.head.appendChild(script)
    }).catch(error => {
        loading = undefined
        throw error
    })
    return loading
}

export async function getCaptchaToken(): Promise<string | undefined> {
    const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim()
    // Existing local environments can run without CAPTCHA until the server
    // enables enforcement. Supabase must reject missing tokens after rollout.
    if (!sitekey) return undefined

    const api = await loadTurnstile()
    const container = document.createElement("div")
    document.body.appendChild(container)
    try {
        return await runCaptchaChallenge(api, sitekey, container)
    } finally {
        container.remove()
    }
}
