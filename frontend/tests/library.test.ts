import assert from "node:assert/strict"
import { test } from "node:test"
import { selectLibraryItems } from "../src/lib/library.ts"

const items = Object.freeze([
    Object.freeze({ title: "ＧＥＳＴＡＧＥ.pdf", updated_at: "2026-12-10T10:00:00+09:00" }),
    Object.freeze({ title: "研究発表.pdf", updated_at: "2026-12-10T02:00:00Z" }),
    Object.freeze({ title: "会議資料.pdf", updated_at: "2026-12-09T23:00:00Z" }),
])

test("search normalizes width, case and surrounding whitespace", () => {
    assert.deepEqual(selectLibraryItems(items, " gestage ", "new"), [items[0]])
    assert.deepEqual(selectLibraryItems(items, "研究", "new"), [items[1]])
})
test("sort compares instants across timezone offsets without changing source", () => {
    assert.deepEqual(selectLibraryItems(items, "", "new"), [items[1], items[0], items[2]])
    assert.deepEqual(selectLibraryItems(items, "", "old"), [items[2], items[0], items[1]])
    assert.equal(items[0].title, "ＧＥＳＴＡＧＥ.pdf")
})
test("name ordering and missing matches", () => {
    const names = [{ title: "い.pdf", updated_at: "2026-12-10" }, { title: "あ.pdf", updated_at: "2026-12-10" }]
    assert.deepEqual(selectLibraryItems(names, "", "name"), [names[1], names[0]])
    assert.deepEqual(selectLibraryItems(items, "存在しない資料", "new"), [])
    assert.deepEqual(selectLibraryItems([], "", "new"), [])
})
