import assert from "node:assert/strict"
import { test } from "node:test"
import { StorageClient } from "@supabase/storage-js"

test("storage SDK passes cancellation to the download transport", async () => {
    const controller = new AbortController()
    let started!: () => void
    const requestStarted = new Promise<void>(resolve => { started = resolve })
    const client = new StorageClient("https://storage.example.invalid", {}, async (_input, init) => {
        assert.equal(init?.signal, controller.signal)
        started()
        return new Promise<Response>((_resolve, reject) => {
            controller.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true })
        })
    })
    const download = Promise.resolve(client.from("presentations").download("test.pdf", {}, { signal: controller.signal }))
    await requestStarted
    controller.abort()
    const result = await download
    assert.equal(result.data, null)
    assert.ok(result.error)
})
