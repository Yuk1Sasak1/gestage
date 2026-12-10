import assert from "node:assert/strict"
import { test } from "node:test"
import { requireJoinedSession, JOIN_FAILURE_MESSAGE } from "../src/lib/joinResult.ts"

test("rejects null, missing or malformed join results", () => {
    for (const value of [null, undefined, { id: "" }, { id: "undefined" }, { id: null }]) {
        assert.throws(() => requireJoinedSession(value as { id: string } | null | undefined), { message: JOIN_FAILURE_MESSAGE })
    }
})

test("preserves a valid session response", () => {
    const session = { id: "12345678-1234-4123-8123-123456789abc", status: "live" }
    assert.equal(requireJoinedSession(session), session)
})
