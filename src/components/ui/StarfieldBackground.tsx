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
  colorDark: string
  colorLight: string
  hasHalo: boolean
  sparkle: boolean
}

interface ShootingStar {
  x: number
  y: number
  vx: number
  vy: number
  length: number
  life: number
  maxLife: number
}

const DARK_STAR_COLORS = [
  '226, 234, 255', // ice blue-white
  '255, 255, 255', // crisp white
  '198, 224, 255', // pale cyan
  '220, 206, 255', // soft violet
  '255, 235, 204', // warm champagne
]

const LIGHT_STAR_COLORS = [
  '79, 97, 168',
  '62, 118, 178',
  '112, 92, 176',
]

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function createStars(count: number, width: number, height: number): Star[] {
  const stars: Star[] = []
  for (let i = 0; i < count; i += 1) {
    const roll = Math.random()
    // Three distinct depth planes: far dust (58%), midground (30%), foreground hero stars (12%).
    const layer = roll < 0.58 ? 0 : roll < 0.88 ? 1 : 2
    const radius =
      layer === 0
        ? 0.45 + Math.random() * 0.65
        : layer === 1
          ? 0.85 + Math.random() * 0.85
          : 1.35 + Math.random() * 0.95
    const alpha =
      layer === 0
        ? 0.14 + Math.random() * 0.24
        : layer === 1
          ? 0.28 + Math.random() * 0.34
          : 0.55 + Math.random() * 0.35
    const depth =
      layer === 0
        ? 0.18 + Math.random() * 0.24
        : layer === 1
          ? 0.48 + Math.random() * 0.34
          : 0.92 + Math.random() * 0.45

    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius,
      alpha,
      depth,
      phase: Math.random() * Math.PI * 2,
      speed: 0.35 + Math.random() * 0.9,
      colorDark: pick(DARK_STAR_COLORS),
      colorLight: pick(LIGHT_STAR_COLORS),
      hasHalo: layer === 2,
      sparkle: layer === 2 && Math.random() < 0.42,
    })
  }
  return stars
}

function createHaloSprites(colors: readonly string[]): Map<string, HTMLCanvasElement> {
  const sprites = new Map<string, HTMLCanvasElement>()
  if (typeof document === 'undefined') return sprites
  const size = 48
  const half = size / 2
  for (const rgb of colors) {
    const sprite = document.createElement('canvas')
    sprite.width = size
    sprite.height = size
    const sctx = sprite.getContext('2d')
    if (!sctx) continue
    const grad = sctx.createRadialGradient(half, half, 0, half, half, half)
    grad.addColorStop(0, `rgba(${rgb}, 0.42)`)
    grad.addColorStop(1, `rgba(${rgb}, 0)`)
    sctx.fillStyle = grad
    sctx.fillRect(0, 0, size, size)
    sprites.set(rgb, sprite)
  }
  return sprites
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
): void {
  ctx.save()
  ctx.strokeStyle = `rgba(${color}, ${alpha.toFixed(3)})`
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.moveTo(x - size, y)
  ctx.lineTo(x + size, y)
  ctx.moveTo(x, y - size)
  ctx.lineTo(x, y + size)
  ctx.stroke()
  ctx.restore()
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
    let shootingStar: ShootingStar | null = null
    let nextShootAt = performance.now() + 4500 + Math.random() * 5000
    const haloSprites = createHaloSprites(DARK_STAR_COLORS)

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
        const count = width < 640 ? 48 : 96
        stars = createStars(count, width, height)
      }
    }

    resize()

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let prevTime = performance.now()
    let rafId = 0
    let listenersAttached = false

    const spawnShootingStar = (now: number) => {
      const startX = width * (0.15 + Math.random() * 0.7)
      const startY = height * (0.04 + Math.random() * 0.28)
      const angle = ((24 + Math.random() * 18) * Math.PI) / 180
      const speed = 420 + Math.random() * 200
      shootingStar = {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 90 + Math.random() * 75,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.35,
      }
      nextShootAt = now + 7000 + Math.random() * 7500
    }

    const draw = (timeMs: number) => {
      const dt = Math.min((timeMs - prevTime) / 1000, 0.08)
      prevTime = timeMs
      const t = timeMs / 1000
      const reduced = isReduced()
      currentX += (targetX - currentX) * 0.06
      currentY += (targetY - currentY) * 0.06

      ctx.clearRect(0, 0, width, height)
      const isDark = themeRef.current === 'dark'

      // Ultra-subtle ambient drift gives depth even when the cursor is idle.
      const driftX = reduced ? 0 : Math.sin(t * 0.08) * 14
      const driftY = reduced ? 0 : (t * 2.4) % height

      for (const star of stars) {
        const twinkle = reduced ? 1 : 0.68 + Math.sin(t * star.speed + star.phase) * 0.32
        const drawX = (star.x + (currentX + driftX) * star.depth + width * 2) % width
        const drawY = (star.y + (currentY - driftY) * star.depth + height * 4) % height
        const baseAlpha = star.alpha * twinkle * (isDark ? 0.95 : 0.34)
        const rgb = isDark ? star.colorDark : star.colorLight

        if (star.hasHalo && isDark) {
          const sprite = haloSprites.get(star.colorDark)
          if (sprite) {
            const haloRadius = star.radius * 4.4
            ctx.globalAlpha = baseAlpha
            ctx.drawImage(
              sprite,
              drawX - haloRadius,
              drawY - haloRadius,
              haloRadius * 2,
              haloRadius * 2,
            )
            ctx.globalAlpha = 1
          }
        }

        ctx.beginPath()
        ctx.arc(drawX, drawY, star.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${rgb}, ${baseAlpha.toFixed(3)})`
        ctx.fill()

        if (star.sparkle && isDark && twinkle > 0.72) {
          const sparkleSize = star.radius * (3.2 + (twinkle - 0.72) * 3.8)
          drawSparkle(ctx, drawX, drawY, sparkleSize, rgb, baseAlpha * 0.55)
        }
      }

      if (!reduced && isDark && !document.hidden) {
        if (!shootingStar && timeMs >= nextShootAt) {
          spawnShootingStar(timeMs)
        }
        if (shootingStar) {
          shootingStar.life += Math.max(dt, 0)
          shootingStar.x += shootingStar.vx * Math.max(dt, 0)
          shootingStar.y += shootingStar.vy * Math.max(dt, 0)
          const progress = shootingStar.life / shootingStar.maxLife
          if (progress >= 1) {
            shootingStar = null
          } else {
            const fade = Math.sin(progress * Math.PI)
            const mag = Math.hypot(shootingStar.vx, shootingStar.vy)
            const tailX = shootingStar.x - (shootingStar.vx / mag) * shootingStar.length
            const tailY = shootingStar.y - (shootingStar.vy / mag) * shootingStar.length
            const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY)
            grad.addColorStop(0, `rgba(232, 240, 255, ${(fade * 0.78).toFixed(3)})`)
            grad.addColorStop(0.35, `rgba(170, 200, 255, ${(fade * 0.34).toFixed(3)})`)
            grad.addColorStop(1, 'rgba(170, 200, 255, 0)')
            ctx.save()
            ctx.strokeStyle = grad
            ctx.lineWidth = 1.4
            ctx.lineCap = 'round'
            ctx.beginPath()
            ctx.moveTo(shootingStar.x, shootingStar.y)
            ctx.lineTo(tailX, tailY)
            ctx.stroke()
            ctx.restore()
          }
        }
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
      targetX = -nx * 36
      targetY = -ny * 28
    }

    const onDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return
      const gx = Math.max(-25, Math.min(25, event.gamma)) / 25
      const gy = Math.max(-25, Math.min(25, event.beta - 35)) / 25
      targetX = gx * 22
      targetY = gy * 18
    }

    const onVisibilityChange = () => {
      if (!document.hidden && !isReduced()) {
        window.cancelAnimationFrame(rafId)
        prevTime = performance.now()
        rafId = window.requestAnimationFrame(draw)
      }
    }

    const syncMotionListeners = () => {
      window.cancelAnimationFrame(rafId)
      if (isReduced()) {
        shootingStar = null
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
        prevTime = performance.now()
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
