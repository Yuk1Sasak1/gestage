import assert from "node:assert/strict"
import { test } from "node:test"
import { createSessionRefresh } from "../src/lib/sessionRefresh.ts"

function deferred<T>() {
    let resolve!: (value: T) => void
    let reject!: (reason: unknown) => void
    const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no })
    return { promise, resolve, reject }
}

test("coalesces refresh bursts without overlapping requests", async () => {
    const first = deferred<number>()
    const second = deferred<number>()
    const applied: number[] = []
    let calls = 0
    const q = createSessionRefresh(() => (++calls === 1 ? first : second).promise, value => applied.push(value), assert.fail, 1)
    const done = q.refresh()
    await Promise.resolve()
    void q.refresh()
    void q.refresh()
    assert.equal(calls, 1)
    first.resolve(1)
    await Promise.resolve()
    assert.equal(calls, 2)
    second.resolve(2)
    await done
    assert.deepEqual(applied, [1, 2])
})

test("ignores obsolete page results even after returning to the same page", async () => {
    const first = deferred<number>()
    const applied: number[] = []
    let calls = 0
    const q = createSessionRefresh(() => ++calls === 1 ? first.promise : Promise.resolve(2), value => applied.push(value), assert.fail, 1)
    const done = q.refresh()
    await Promise.resolve()
    q.setPage(2)
    q.setPage(1)
    first.resolve(1)
    await done
    assert.deepEqual(applied, [2])
    assert.equal(calls, 2)
})

test("disposal ignores pending results and stops further loads", async () => {
    const first = deferred<number>()
    let calls = 0
    const q = createSessionRefresh(() => { calls++; return first.promise }, () => assert.fail("stale apply"), assert.fail, 1)
    const done = q.refresh()
    await Promise.resolve()
    void q.refresh()
    q.dispose()
    first.resolve(1)
    await done
    await q.refresh()
    assert.equal(calls, 1)
})

test("recovers after a failed request", async () => {
    const errors: unknown[] = []
    const applied: number[] = []
    let calls = 0
    const q = createSessionRefresh(async () => {
        if (++calls === 1) throw new Error("offline")
        return 42
    }, value => applied.push(value), error => errors.push(error), 1)
    await q.refresh()
    await q.refresh()
    assert.equal(errors.length, 1)
    assert.deepEqual(applied, [42])
})
