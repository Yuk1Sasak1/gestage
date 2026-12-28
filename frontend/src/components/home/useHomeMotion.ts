import { useEffect, type RefObject } from "react"
import { chooseActiveDemo } from "./motionSelection"

const entranceDuration = 1220

export function useHomeMotion(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const header = root.querySelector<HTMLElement>(".header-shell")
    const hero = root.querySelector<HTMLElement>(".hero")
    const sections = Array.from(root.querySelectorAll<HTMLElement>(".feature-section"))
    if (!header || !hero) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let observer: IntersectionObserver | undefined
    const timers = new Map<HTMLElement, number>()
    const stateClasses = ["appeared", "ready", "demo-started", "demo-running", "demo-finished"]

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    function reveal(section: HTMLElement) {
      if (section.classList.contains("appeared")) return
      section.classList.add("appeared")
      timers.set(section, window.setTimeout(() => {
        timers.delete(section)
        section.classList.add("ready")
        schedule()
      }, entranceDuration))
    }

    function update() {
      frame = 0
      const headerBottom = header!.getBoundingClientRect().bottom
      header!.classList.toggle("is-scrolled", window.scrollY > 10)
      root!.classList.toggle("hero-offscreen", hero!.getBoundingClientRect().bottom <= headerBottom)
      root!.classList.toggle("inactive", document.hidden)
      if (document.hidden || reduced.matches) {
        sections.forEach(section => section.classList.remove("demo-running"))
        return
      }

      const demos = sections.map(section => {
        const rect = section.querySelector(".feature-media")!.getBoundingClientRect()
        // On browsers lacking IntersectionObserver, reveal visible sections
        // from the same scroll callback.
        const sectionRect = section.getBoundingClientRect()
        if (sectionRect.bottom > headerBottom && sectionRect.top < window.innerHeight * .9) reveal(section)
        return {
          top: rect.top,
          bottom: rect.bottom,
          finished: section.classList.contains("demo-finished"),
          running: section.classList.contains("demo-running"),
          ready: section.classList.contains("ready"),
        }
      })
      const active = chooseActiveDemo(demos, headerBottom, window.innerHeight)
      sections.forEach((section, i) => {
        section.classList.toggle("demo-running", i === active)
        if (i === active) section.classList.add("demo-started")
      })
    }

    function resetMotion() {
      observer?.disconnect()
      timers.forEach(timer => window.clearTimeout(timer))
      timers.clear()
      sections.forEach(section => section.classList.remove(...stateClasses))
      root!.classList.toggle("motion-enhanced", !reduced.matches)
      if (!reduced.matches && "IntersectionObserver" in window) {
        observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              reveal(entry.target as HTMLElement)
              observer?.unobserve(entry.target)
            }
          })
        }, { threshold: .25 })
        sections.forEach(section => observer!.observe(section))
      }
      schedule()
    }

    function finish(event: AnimationEvent) {
      if (event.animationName !== "gestage-home-playClock") return
      const target = event.target as HTMLElement
      if (!target.classList.contains("demo-clock")) return
      const section = target.closest<HTMLElement>(".feature-section")
      if (!section) return
      section.classList.add("demo-finished")
      section.classList.remove("demo-running")
      schedule()
    }

    root.addEventListener("animationend", finish)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    document.addEventListener("visibilitychange", schedule)
    reduced.addEventListener("change", resetMotion)
    resetMotion()
    return () => {
      observer?.disconnect()
      window.cancelAnimationFrame(frame)
      timers.forEach(timer => window.clearTimeout(timer))
      root.removeEventListener("animationend", finish)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      document.removeEventListener("visibilitychange", schedule)
      reduced.removeEventListener("change", resetMotion)
      sections.forEach(section => section.classList.remove(...stateClasses))
      root.classList.remove("motion-enhanced", "inactive", "hero-offscreen")
    }
  }, [rootRef])
}
