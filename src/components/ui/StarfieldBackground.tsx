import { useEffect, useRef } from 'react'
import { usePreferences } from '../../hooks/usePreferences'

interface Star {
  x: number
  y: number
  radius: number
  alpha: number
  depth: number
  phase: number
  speed: number
}

function createStars(count: number, width: number, height: number): Star[] {
  const stars: Star[] = []
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.6 + Math.random() * 1.35,
      alpha: 0.16 + Math.random() * 0.48,
      depth: 0.35 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.45 + Math.random() * 0.95,
    })
  }
  return stars
}

export function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolvedTheme, starfieldEnabled, reducedMotion: prefReducedMotion } = usePreferences()
  const themeRef = useRef(resolvedTheme)
  const redrawRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    themeRef.current = resolvedTheme
    redrawRef.current?.()
  }, [resolvedTheme])

  useEffect(() => {
    if (!starfieldEnabled) {
      redrawRef.current = null
      return
    }
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    const isReduced = () => prefReducedMotion || motionMedia.matches
    let width = window.innerWidth
    let height = window.innerHeight
    let lastStarWidth = 0
    let lastStarHeight = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let stars: Star[] = []

    const resize = () => {
      const nextWidth = window.innerWidth
      const nextHeight = window.innerHeight
      width = nextWidth
      height = nextHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const shouldRegenerate =
        stars.length === 0 ||
        Math.abs(nextWidth - lastStarWidth) > 2 ||
        Math.abs(nextHeight - lastStarHeight) > 120
      if (shouldRegenerate) {
        lastStarWidth = nextWidth
        lastStarHeight = nextHeight
        const count = width < 640 ? 28 : 50
        stars = createStars(count, width, height)
      }
    }

    resize()

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let rafId = 0
    let listenersAttached = false

    const draw = (timeMs: number) => {
      const t = timeMs / 1000
      const reduced = isReduced()
      currentX += (targetX - currentX) * 0.06
      currentY += (targetY - currentY) * 0.06

      ctx.clearRect(0, 0, width, height)
      const isDark = themeRef.current === 'dark'

      for (const star of stars) {
        const twinkle = reduced ? 1 : 0.72 + Math.sin(t * star.speed + star.phase) * 0.28
        const drawX = (star.x + currentX * star.depth + width) % width
        const drawY = (star.y + currentY * star.depth + height) % height
        const opacity = star.alpha * twinkle * (isDark ? 0.92 : 0.38)

        ctx.beginPath()
        ctx.arc(drawX, drawY, star.radius, 0, Math.PI * 2)
        ctx.fillStyle = isDark
          ? `rgba(210, 222, 255, ${opacity.toFixed(3)})`
          : `rgba(79, 97, 168, ${opacity.toFixed(3)})`
        ctx.fill()
      }

      if (!reduced && !document.hidden) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    redrawRef.current = () => {
      if (isReduced() || document.hidden) {
        draw(0)
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const nx = event.clientX / Math.max(width, 1) - 0.5
      const ny = event.clientY / Math.max(height, 1) - 0.5
      targetX = -nx * 24
      targetY = -ny * 20
    }

    const onDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return
      const gx = Math.max(-25, Math.min(25, event.gamma)) / 25
      const gy = Math.max(-25, Math.min(25, event.beta - 35)) / 25
      targetX = gx * 18
      targetY = gy * 14
    }

    const onVisibilityChange = () => {
      if (!document.hidden && !isReduced()) {
        window.cancelAnimationFrame(rafId)
        rafId = window.requestAnimationFrame(draw)
      }
    }

    const syncMotionListeners = () => {
      window.cancelAnimationFrame(rafId)
      if (isReduced()) {
        if (listenersAttached) {
          window.removeEventListener('pointermove', onPointerMove)
          window.removeEventListener('deviceorientation', onDeviceOrientation)
          document.removeEventListener('visibilitychange', onVisibilityChange)
          listenersAttached = false
        }
        draw(0)
        return
      }
      if (!listenersAttached) {
        window.addEventListener('pointermove', onPointerMove, { passive: true })
        window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true })
        document.addEventListener('visibilitychange', onVisibilityChange)
        listenersAttached = true
      }
      if (!document.hidden) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    const onResize = () => {
      resize()
      if (isReduced() || document.hidden) draw(0)
    }

    syncMotionListeners()
    window.addEventListener('resize', onResize)
    motionMedia.addEventListener('change', syncMotionListeners)

    return () => {
      redrawRef.current = null
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('deviceorientation', onDeviceOrientation)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      motionMedia.removeEventListener('change', syncMotionListeners)
    }
  }, [prefReducedMotion, starfieldEnabled])

  if (!starfieldEnabled) return null

  return <canvas ref={canvasRef} className="starfield-canvas" aria-hidden="true" />
}
