import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue'

const speed = 34 // Design pixels per second
const idleDelay = 1200

// One repeated strip follows the original. Move by elapsed time, keeping the
// fractional position even on browsers that round scrollLeft to whole pixels.
export function useLoopingCards(root: Ref<HTMLElement | undefined>, rows: Map<string, number>, paused: Ref<boolean>) {
  const cleanups: Array<() => void> = []
  onMounted(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    for (const [id, period] of rows) {
      const target = root.value?.querySelector<HTMLElement>(`[data-figma-node="${id}"]`)
      if (!target) continue
      const el = target
      const events = new AbortController()
      const options = { signal: events.signal, passive: true }
      let visible = false,
        touching = false
      let frame = 0,
        last = 0,
        position = 0,
        written = -1
      let resumeAt = 0
      function tick(now: number) {
        const current = el.scrollLeft
        if (current !== written) {
          // Let native momentum finish before autoplay takes over again.
          if (written >= 0) resumeAt = now + idleDelay
          position = current
          written = current
        }
        if (now >= resumeAt && last) {
          position = (position + (Math.min(now - last, 64) * speed) / 1000) % period
          el.scrollLeft = position
          written = el.scrollLeft
        }
        last = now
        frame = requestAnimationFrame(tick)
      }
      function schedule() {
        cancelAnimationFrame(frame)
        last = 0
        if (
          !visible ||
          reduced.matches ||
          document.hidden ||
          paused.value ||
          touching ||
          el.querySelector(':focus-visible')
        )
          return
        frame = requestAnimationFrame(tick)
      }
      const observer = new IntersectionObserver(([entry]) => {
        visible = !!entry?.isIntersecting
        schedule()
      })
      observer.observe(el)
      el.addEventListener(
        'wheel',
        () => {
          resumeAt = performance.now() + idleDelay
        },
        options,
      )
      el.addEventListener(
        'pointerdown',
        (e) => {
          if (e.pointerType === 'mouse') resumeAt = performance.now() + idleDelay
        },
        options,
      )
      el.addEventListener(
        'touchstart',
        () => {
          touching = true
          schedule()
        },
        options,
      )
      const release = (e: TouchEvent) => {
        touching = e.touches.length > 0
        resumeAt = performance.now() + idleDelay
        schedule()
      }
      el.addEventListener('touchend', release, options)
      el.addEventListener('touchcancel', release, options)
      el.addEventListener('focusin', schedule, options)
      el.addEventListener('focusout', schedule, options)
      document.addEventListener('visibilitychange', schedule, options)
      reduced.addEventListener('change', schedule, options)
      const stop = watch(paused, schedule)
      cleanups.push(() => {
        stop()
        observer.disconnect()
        events.abort()
        cancelAnimationFrame(frame)
      })
    }
  })
  onBeforeUnmount(() => cleanups.forEach((cleanup) => cleanup()))
}
