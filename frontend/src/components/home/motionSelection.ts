// Keep each demo separated from the scroll progress itself.
export interface DemoVisibility {
  top: number
  bottom: number
  finished: boolean
  running: boolean
  ready: boolean
}

export function chooseActiveDemo(
  demos: readonly DemoVisibility[],
  headerBottom: number,
  viewportHeight: number,
): number {
  const usable = viewportHeight - headerBottom
  if (usable <= 0) return -1
  const visible = demos.map((demo, index) => ({ demo, index })).filter(({ demo }) => {
    const height = demo.bottom - demo.top
    const midpoint = (demo.top + demo.bottom) / 2
    const visibleHeight = Math.max(0, Math.min(demo.bottom, viewportHeight) - Math.max(demo.top, headerBottom))
    return height > 0 && visibleHeight / height >= .6 &&
      midpoint > headerBottom + usable * .1 && midpoint < headerBottom + usable * .82 && !demo.finished
  })
  // Finish a still-visible demo first, then prefer the first unfinished
  // slide in reading order; paused demos resume from their own timeline.
  const current = visible.find(({ demo }) => demo.running)
  if (current) return current.index
  const next = visible.sort((a, b) => a.demo.top - b.demo.top)[0]
  return next?.demo.ready ? next.index : -1
}
