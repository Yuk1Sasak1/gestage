import assert from "node:assert/strict"
import { test } from "node:test"
import { chooseActiveDemo, type DemoVisibility } from "../src/components/home/motionSelection.ts"
import { homeFeatures, resolveHomeLanguage, showHomeAccount } from "../src/components/home/homeContent.ts"

const demo = (top: number, bottom: number, flags: Partial<DemoVisibility> = {}): DemoVisibility =>
  ({ top, bottom, finished: false, running: false, ready: true, ...flags })

test("one demo plays in reading order, not two simultaneously", () => {
  assert.equal(chooseActiveDemo([demo(110, 450), demo(475, 815)], 78, 936), 0)
  assert.equal(chooseActiveDemo([demo(110, 450, { finished: true }), demo(475, 815)], 78, 936), 1)
})
test("waits until the slide entrance is complete", () => {
  assert.equal(chooseActiveDemo([demo(110, 450, { ready: false }), demo(475, 815)], 78, 936), -1)
})
test("finishes a visible active demo before starting another", () => {
  assert.equal(chooseActiveDemo([demo(110, 450), demo(475, 815, { running: true })], 78, 936), 1)
})
test("does not start under the fixed header or when offscreen", () => {
  assert.equal(chooseActiveDemo([demo(-200, 100, { running: true }), demo(950, 1250)], 78, 936), -1)
  assert.equal(chooseActiveDemo([demo(-200, 100, { running: true }), demo(110, 450)], 78, 936), 1)
})
test("language follows browser preferences unless a supported choice was saved", () => {
  assert.equal(resolveHomeLanguage(null, "ja-JP"), "ja")
  assert.equal(resolveHomeLanguage(null, "en-US"), "en")
  assert.equal(resolveHomeLanguage("en", "ja-JP"), "en")
  assert.equal(resolveHomeLanguage("unknown", "ja-JP"), "ja")
})
test("all five demos have unique keys and distinct sample slide pages", () => {
  assert.deepEqual(homeFeatures.map(feature => feature.key), ["point", "swipe", "voice", "join", "react"])
  assert.deepEqual(homeFeatures.map(feature => feature.page), [3, 4, 6, 10, 12])
  for (const feature of homeFeatures) {
    assert.ok(feature.duration > 0 && feature.title.ja && feature.title.en)
  }
})
test("home account menu only appears for signed-in non-anonymous users", () => {
  assert.equal(showHomeAccount(true, null), false)
  assert.equal(showHomeAccount(true, { is_anonymous: false }), false)
  assert.equal(showHomeAccount(false, null), false)
  assert.equal(showHomeAccount(false, { is_anonymous: true }), false)
  assert.equal(showHomeAccount(false, { is_anonymous: false }), true)
})
