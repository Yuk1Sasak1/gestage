import assert from "node:assert/strict"
import { test } from "node:test"
import { runCaptchaChallenge } from "../src/lib/captchaChallenge.ts"
import type { TurnstileApi } from "../src/lib/captchaChallenge.ts"

function mock(mode: "success" | "error" | "expired" | "timeout" | "empty") {
    let options: Parameters<TurnstileApi["render"]>[1]
    const removed: string[] = []
    const api: TurnstileApi = {
        render(_container, config) {
            options = config
            assert.equal(config.execution, "execute")
            return "widget"
        },
        execute(id) {
            assert.equal(id, "widget")
            if (mode === "success") options.callback("fresh-token")
            if (mode === "empty") options.callback("")
            if (mode === "error") options["error-callback"]()
            if (mode === "expired") options["expired-callback"]()
        },
        remove(id) { removed.push(id) },
    }
    return { api, removed }
}

test("returns a token and removes widget", async () => {
    const { api, removed } = mock("success")
    assert.equal(await runCaptchaChallenge(api, "site-key", {} as HTMLElement), "fresh-token")
    assert.deepEqual(removed, ["widget"])
})

for (const mode of ["error", "expired", "timeout", "empty"] as const) {
    test(`rejects ${mode} and removes widget`, async () => {
        const { api, removed } = mock(mode)
        await assert.rejects(runCaptchaChallenge(api, "site-key", {} as HTMLElement, 10))
        assert.deepEqual(removed, ["widget"])
    })
}
