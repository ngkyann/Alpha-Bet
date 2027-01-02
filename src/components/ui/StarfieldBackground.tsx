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
  width: number
  opacity: number
  life: number
  maxLife: number
  colorDark: string
  colorLight: string
  headRadius: number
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
  ctx.strokeStyle = `rgba(${color}, ${alpha.toFixed(3)})`
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.moveTo(x - size, y)
  ctx.lineTo(x + size, y)
  ctx.moveTo(x, y - size)
  ctx.lineTo(x, y + size)
  ctx.stroke()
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
    let width = Math.max(window.innerWidth, 1)
    let height = Math.max(window.innerHeight, 1)
    let lastStarWidth = 0
    let lastStarHeight = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let stars: Star[] = []
    let shootingStars: ShootingStar[] = []
    let nextShootAt = performance.now() + 250
    const haloSprites = createHaloSprites(DARK_STAR_COLORS)

    const resize = () => {
      const nextWidth = Math.max(window.innerWidth, 1)
      const nextHeight = Math.max(window.innerHeight, 1)
      width = nextWidth
      height = nextHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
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
      const maxConcurrent = width < 640 ? 3 : 6
      if (shootingStars.length >= maxConcurrent) {
        nextShootAt = now + 500
        return
      }
      const roll = Math.random()
      // 3 visual tiers: fine distant streak, medium meteor, bright hero meteor.
      const tier = roll < 0.5 ? 0 : roll < 0.86 ? 1 : 2
      // Consistent diagonal shower direction (upper-right -> lower-left).
      const angle = ((138 + Math.random() * 14) * Math.PI) / 180
      const speed =
        tier === 0
          ? 300 + Math.random() * 140
          : tier === 1
            ? 420 + Math.random() * 160
            : 540 + Math.random() * 160
      const startX = width * (0.18 + Math.random() * 0.96)
      const startY = -height * 0.06 + Math.random() * height * 0.52
      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length:
          tier === 0
            ? 65 + Math.random() * 45
            : tier === 1
              ? 110 + Math.random() * 65
              : 165 + Math.random() * 85,
        width: tier === 0 ? 0.9 : tier === 1 ? 1.35 : 2,
        opacity: tier === 0 ? 0.45 : tier === 1 ? 0.68 : 0.9,
        life: 0,
        maxLife: tier === 0 ? 0.95 + Math.random() * 0.45 : 0.8 + Math.random() * 0.45,
        colorDark: pick(DARK_STAR_COLORS),
        colorLight: pick(LIGHT_STAR_COLORS),
        headRadius: tier === 0 ? 1.1 : tier === 1 ? 1.7 : 2.5,
      })
      nextShootAt = now + (width < 640 ? 900 + Math.random() * 1100 : 550 + Math.random() * 900)
    }

    // Seed two initial meteors so the shower feels alive immediately on load.
    if (!isReduced()) {
      const now = performance.now()
      spawnShootingStar(now)
      spawnShootingStar(now)
      if (shootingStars[0]) {
        shootingStars[0].life = shootingStars[0].maxLife * 0.25
        shootingStars[0].x += shootingStars[0].vx * shootingStars[0].life
        shootingStars[0].y += shootingStars[0].vy * shootingStars[0].life
      }
      if (shootingStars[1]) {
        shootingStars[1].life = shootingStars[1].maxLife * 0.55
        shootingStars[1].x += shootingStars[1].vx * shootingStars[1].life
        shootingStars[1].y += shootingStars[1].vy * shootingStars[1].life
      }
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

      if (!reduced && !document.hidden) {
        if (timeMs >= nextShootAt) {
          spawnShootingStar(timeMs)
        }
        const safeDt = Math.max(dt, 0)
        const alive: ShootingStar[] = []
        for (const meteor of shootingStars) {
          meteor.life += safeDt
          meteor.x += meteor.vx * safeDt
          meteor.y += meteor.vy * safeDt
          const progress = meteor.life / meteor.maxLife
          if (progress >= 1 || meteor.x < -meteor.length || meteor.y > height + meteor.length) {
            continue
          }
          alive.push(meteor)

          const fade = Math.sin(progress * Math.PI)
          const alpha = meteor.opacity * fade * (isDark ? 1 : 0.42)
          const rgb = isDark ? meteor.colorDark : meteor.colorLight
          const mag = Math.hypot(meteor.vx, meteor.vy)
          const tailX = meteor.x - (meteor.vx / mag) * meteor.length
          const tailY = meteor.y - (meteor.vy / mag) * meteor.length

          const grad = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY)
          if (isDark) {
            grad.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`)
            grad.addColorStop(0.18, `rgba(${rgb}, ${(alpha * 0.78).toFixed(3)})`)
            grad.addColorStop(0.55, `rgba(${rgb}, ${(alpha * 0.24).toFixed(3)})`)
          } else {
            grad.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`)
            grad.addColorStop(0.45, `rgba(${rgb}, ${(alpha * 0.32).toFixed(3)})`)
          }
          grad.addColorStop(1, `rgba(${rgb}, 0)`)

          ctx.strokeStyle = grad
          ctx.lineWidth = meteor.width
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(meteor.x, meteor.y)
          ctx.lineTo(tailX, tailY)
          ctx.stroke()

          // Glowing meteor head using pre-rendered halo sprite in dark mode.
          if (isDark) {
            const sprite = haloSprites.get(meteor.colorDark)
            if (sprite) {
              const flareR = meteor.headRadius * 5.2
              ctx.globalAlpha = Math.min(1, alpha * 1.15)
              ctx.drawImage(sprite, meteor.x - flareR, meteor.y - flareR, flareR * 2, flareR * 2)
              ctx.globalAlpha = 1
            }
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`
          } else {
            ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.9).toFixed(3)})`
          }
          ctx.beginPath()
          ctx.arc(meteor.x, meteor.y, meteor.headRadius * 0.65, 0, Math.PI * 2)
          ctx.fill()
        }
        shootingStars = alive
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
        shootingStars = []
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
