type WidgetOptions = {
    sitekey: string
    execution: "execute"
    callback: (token: string) => void
    "error-callback": () => void
    "expired-callback": () => void
    "timeout-callback": () => void
}

export type TurnstileApi = {
    render: (container: HTMLElement, options: WidgetOptions) => string
    execute: (id: string) => void
    remove: (id: string) => void
}

export async function runCaptchaChallenge(
    api: TurnstileApi,
    sitekey: string,
    container: HTMLElement,
    timeoutMs = 20000,
): Promise<string> {
    let widget: string | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
        return await new Promise<string>((resolve, reject) => {
            const fail = () => reject(new Error("ボット認証に失敗しました。再試行してください。"))
            timer = setTimeout(fail, timeoutMs)
            widget = api.render(container, {
                sitekey,
                execution: "execute",
                callback: token => token ? resolve(token) : fail(),
                "error-callback": fail,
                "expired-callback": fail,
                "timeout-callback": fail,
            })
            api.execute(widget)
        })
    } finally {
        clearTimeout(timer)
        if (widget !== undefined) api.remove(widget)
    }
}
