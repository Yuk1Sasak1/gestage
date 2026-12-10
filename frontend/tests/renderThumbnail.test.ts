import assert from "node:assert/strict"
import { test } from "node:test"
import type { PDFDocumentLoadingTask } from "pdfjs-dist"
import { renderThumbnail } from "../src/lib/renderThumbnail.ts"

function fixture() {
    let destroyed = 0
    let cancelled = 0
    let rendered = 0
    const canvas = { width: 0, height: 0, getContext: () => ({}) } as unknown as HTMLCanvasElement
    const page = {
        getViewport: ({ scale }: { scale: number }) => ({ width: 600 * scale, height: 800 * scale }),
        render: () => {
            rendered++
            return { promise: Promise.resolve(), cancel: () => { cancelled++ } }
        },
    }
    const task = {
        promise: Promise.resolve({ getPage: async (number: number) => { assert.equal(number, 1); return page } }),
        destroy: async () => { destroyed++ },
    }
    const create = () => task as unknown as PDFDocumentLoadingTask
    const load = async () => new ArrayBuffer(0)
    const controller = new AbortController()
    return { canvas, page, task, create, load, controller, counts: () => ({ destroyed, cancelled, rendered }) }
}

test("renders first page within bounds and releases PDF", async () => {
    const f = fixture()
    assert.equal(await renderThumbnail(f.canvas, f.load, f.create, f.controller.signal), true)
    assert.equal(f.canvas.width, 270)
    assert.equal(f.canvas.height, 360)
    assert.deepEqual(f.counts(), { destroyed: 1, cancelled: 0, rendered: 1 })
})
test("already cancelled work does not download or parse", async () => {
    const f = fixture()
    f.controller.abort()
    assert.equal(await renderThumbnail(f.canvas, async () => { assert.fail("downloaded") }, f.create, f.controller.signal), false)
    assert.equal(f.counts().destroyed, 0)
})
test("cancellation while downloading prevents parsing", async () => {
    const f = fixture()
    assert.equal(await renderThumbnail(f.canvas, async () => { f.controller.abort(); return new ArrayBuffer(0) }, () => { assert.fail("parsed") }, f.controller.signal), false)
})
test("download failure propagates without creating a PDF", async () => {
    const f = fixture()
    await assert.rejects(renderThumbnail(f.canvas, async () => { throw new Error("offline") }, () => { assert.fail("parsed") }, f.controller.signal), /offline/)
})
test("invalid PDF releases loading task", async () => {
    const f = fixture()
    f.task.promise = Promise.reject(new Error("invalid PDF"))
    await assert.rejects(renderThumbnail(f.canvas, f.load, f.create, f.controller.signal), /invalid PDF/)
    assert.equal(f.counts().destroyed, 1)
})
test("render failure still releases PDF", async () => {
    const f = fixture()
    f.page.render = () => ({ promise: Promise.reject(new Error("render failed")), cancel: () => {} })
    await assert.rejects(renderThumbnail(f.canvas, f.load, f.create, f.controller.signal), /render failed/)
    assert.equal(f.counts().destroyed, 1)
})
test("abort interrupts rendering and destroys loading task exactly once", async () => {
    const f = fixture()
    let cancelCount = 0
    f.page.render = () => {
        const promise = new Promise<void>((_resolve, reject) => {
            queueMicrotask(() => f.controller.abort())
            f.page.render = () => { throw new Error("unexpected second render") }
            cancelRender = () => { cancelCount++; reject(new Error("cancelled")) }
        })
        return { promise, cancel: () => cancelRender() }
    }
    let cancelRender = () => {}
    await assert.rejects(renderThumbnail(f.canvas, f.load, f.create, f.controller.signal), /cancelled/)
    assert.equal(cancelCount, 1)
    assert.equal(f.counts().destroyed, 1)
})
