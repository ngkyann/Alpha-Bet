import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { usePreferences } from '../../hooks/usePreferences'
import { getPlatformLabel } from '../../services/appRegistry'
import { triggerHaptic } from '../../services/haptics'
import type { GreekApp } from '../../types/app'
import { BrandLogo } from '../ui/BrandLogo'

interface AlphabetOrbitProps {
  apps: readonly GreekApp[]
  liveWebIds: ReadonlySet<string>
  favoriteIds?: ReadonlySet<string>
  query: string
  isActive?: boolean
  onReset: () => void
  onRecordRecent?: (appId: string) => void
}

const ZOOM_DURATION_MS = 380
const BASE_OUTER_DPS = 5 // ~72s per revolution CW
const BASE_INNER_DPS = -10 // ~36s per revolution CCW
const BASE_RING_DPS = 6.67 // ~54s per revolution CW
const WARP_MULTIPLIER = 4.6
const DRAG_CLICK_THRESHOLD_PX = 8

function getOrbitPosition(index: number, total: number, radiusPercent: number, startDeg = -90) {
  const safeTotal = Math.max(total, 1)
  const angleRad = ((startDeg + (360 / safeTotal) * index) * Math.PI) / 180
  return {
    left: `${(50 + radiusPercent * Math.cos(angleRad)).toFixed(3)}%`,
    top: `${(50 + radiusPercent * Math.sin(angleRad)).toFixed(3)}%`,
  }
}

export function AlphabetOrbit({
  apps,
  liveWebIds,
  favoriteIds,
  query,
  isActive = true,
  onReset,
  onRecordRecent,
}: AlphabetOrbitProps) {
  const { t } = useLanguage()
  const { reducedMotion: prefReducedMotion } = usePreferences()
  const navigate = useNavigate()
  const [launchingApp, setLaunchingApp] = useState<GreekApp | null>(null)
  const [isWarping, setIsWarping] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const outerLayerRef = useRef<HTMLDivElement>(null)
  const innerLayerRef = useRef<HTMLDivElement>(null)
  const innerRingRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | null>(null)
  const clickResetTimerRef = useRef<number | null>(null)
  const dragListenersCleanupRef = useRef<(() => void) | null>(null)
  const activePointerIdRef = useRef<number | null>(null)

  const stateRef = useRef({
    outerAngle: 0,
    innerAngle: 0,
    ringAngle: 0,
    dragVelocity: 0,
    warpFactor: 1,
    warping: false,
    dragging: false,
    movedDistance: 0,
    suppressClick: false,
    lastPointerAngle: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    lastMoveTime: 0,
    lastActiveTime: 0,
  })

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
      if (clickResetTimerRef.current !== null) {
        window.clearTimeout(clickResetTimerRef.current)
      }
      dragListenersCleanupRef.current?.()
    }
  }, [])

  // Drives continuous orbit rotation, drag inertia, and warp acceleration via GPU transforms.
  // Pauses rAF when hidden (or off-tab) while fast-forwarding angles on resume so it feels seamless.
  useEffect(() => {
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    const state = stateRef.current
    let rafId = 0
    let prevTime = performance.now()

    const applyAngles = () => {
      if (outerLayerRef.current) {
        const outerStr = `${state.outerAngle.toFixed(2)}deg`
        outerLayerRef.current.style.setProperty('--outer-angle', outerStr)
        outerLayerRef.current.style.transform = `rotate(${outerStr})`
      }
      if (innerLayerRef.current) {
        const innerStr = `${state.innerAngle.toFixed(2)}deg`
        innerLayerRef.current.style.setProperty('--inner-angle', innerStr)
        innerLayerRef.current.style.transform = `rotate(${innerStr})`
      }
      if (innerRingRef.current) {
        innerRingRef.current.style.transform = `translate(-50%, -50%) rotate(${state.ringAngle.toFixed(2)}deg)`
      }
    }

    const tick = (now: number) => {
      const dt = Math.min((now - prevTime) / 1000, 0.08)
      prevTime = now

      const targetWarp = state.warping ? WARP_MULTIPLIER : 1
      state.warpFactor += (targetWarp - state.warpFactor) * Math.min(1, dt * 5.2)

      if (!state.dragging) {
        state.outerAngle = (state.outerAngle + (BASE_OUTER_DPS * state.warpFactor + state.dragVelocity) * dt) % 360
        state.innerAngle = (state.innerAngle + (BASE_INNER_DPS * state.warpFactor - state.dragVelocity * 1.15) * dt) % 360
        state.ringAngle = (state.ringAngle + (BASE_RING_DPS * state.warpFactor + state.dragVelocity * 0.6) * dt) % 360
        state.dragVelocity *= Math.pow(0.24, dt)
        if (Math.abs(state.dragVelocity) < 0.08) {
          state.dragVelocity = 0
        }
      }

      applyAngles()
      if (!document.hidden && isActive) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const syncLoop = () => {
      window.cancelAnimationFrame(rafId)
      if (prefReducedMotion || motionMedia.matches || document.hidden || !isActive) {
        if (state.lastActiveTime === 0) {
          state.lastActiveTime = performance.now()
        }
        return
      }
      const now = performance.now()
      if (state.lastActiveTime > 0) {
        const elapsedSec = Math.min((now - state.lastActiveTime) / 1000, 3600)
        state.outerAngle = (state.outerAngle + BASE_OUTER_DPS * elapsedSec) % 360
        state.innerAngle = (state.innerAngle + BASE_INNER_DPS * elapsedSec) % 360
        state.ringAngle = (state.ringAngle + BASE_RING_DPS * elapsedSec) % 360
        state.lastActiveTime = 0
        applyAngles()
      }
      prevTime = now
      rafId = window.requestAnimationFrame(tick)
    }

    syncLoop()
    document.addEventListener('visibilitychange', syncLoop)
    motionMedia.addEventListener('change', syncLoop)
    return () => {
      window.cancelAnimationFrame(rafId)
      if (state.lastActiveTime === 0) {
        state.lastActiveTime = performance.now()
      }
      document.removeEventListener('visibilitychange', syncLoop)
      motionMedia.removeEventListener('change', syncLoop)
    }
  }, [isActive, prefReducedMotion])

  const getPointerAngle = (clientX: number, clientY: number) => {
    const el = stageRef.current
    if (!el) return 0
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI
  }

  const updateDrag = (clientX: number, clientY: number) => {
    const s = stateRef.current
    if (!s.dragging) return

    const dx = clientX - s.lastPointerX
    const dy = clientY - s.lastPointerY
    s.movedDistance += Math.hypot(dx, dy)
    s.lastPointerX = clientX
    s.lastPointerY = clientY

    const nextAngle = getPointerAngle(clientX, clientY)
    let deltaDeg = nextAngle - s.lastPointerAngle
    if (deltaDeg > 180) deltaDeg -= 360
    if (deltaDeg < -180) deltaDeg += 360
    s.lastPointerAngle = nextAngle

    const now = performance.now()
    const dt = Math.max((now - s.lastMoveTime) / 1000, 0.008)
    s.lastMoveTime = now

    s.outerAngle = (s.outerAngle + deltaDeg) % 360
    s.innerAngle = (s.innerAngle - deltaDeg * 1.15) % 360
    s.ringAngle = (s.ringAngle + deltaDeg * 0.6) % 360

    const clampedVel = Math.max(-240, Math.min(240, deltaDeg / dt))
    s.dragVelocity = s.dragVelocity * 0.35 + clampedVel * 0.65

    if (s.movedDistance > DRAG_CLICK_THRESHOLD_PX) {
      s.suppressClick = true
    }
  }

  const endDrag = () => {
    const s = stateRef.current
    if (!s.dragging) return
    s.dragging = false
    activePointerIdRef.current = null
    dragListenersCleanupRef.current?.()
    dragListenersCleanupRef.current = null

    if (s.suppressClick) {
      if (clickResetTimerRef.current !== null) {
        window.clearTimeout(clickResetTimerRef.current)
      }
      clickResetTimerRef.current = window.setTimeout(() => {
        clickResetTimerRef.current = null
        stateRef.current.suppressClick = false
      }, 60)
    }
  }

  const handleStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('.orbit-core')) return
    if (event.button !== 0 && event.pointerType === 'mouse') return
    if (prefReducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (activePointerIdRef.current !== null) return
    dragListenersCleanupRef.current?.()

    const s = stateRef.current
    activePointerIdRef.current = event.pointerId
    s.dragging = true
    s.movedDistance = 0
    s.suppressClick = false
    s.lastPointerAngle = getPointerAngle(event.clientX, event.clientY)
    s.lastPointerX = event.clientX
    s.lastPointerY = event.clientY
    s.lastMoveTime = performance.now()
    s.dragVelocity = 0

    const onWindowMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== activePointerIdRef.current) return
      updateDrag(moveEvent.clientX, moveEvent.clientY)
    }
    const onWindowEnd = (endEvent: PointerEvent) => {
      if (endEvent.pointerId !== activePointerIdRef.current) return
      endDrag()
    }
    window.addEventListener('pointermove', onWindowMove)
    window.addEventListener('pointerup', onWindowEnd)
    window.addEventListener('pointercancel', onWindowEnd)
    dragListenersCleanupRef.current = () => {
      window.removeEventListener('pointermove', onWindowMove)
      window.removeEventListener('pointerup', onWindowEnd)
      window.removeEventListener('pointercancel', onWindowEnd)
    }
  }

  const handleWarpStart = (event?: ReactPointerEvent<HTMLButtonElement>) => {
    if (event && event.button !== 0 && event.pointerType === 'mouse') return
    if (prefReducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    stateRef.current.warping = true
    setIsWarping(true)
    triggerHaptic(10)
  }

  const handleWarpEnd = () => {
    stateRef.current.warping = false
    setIsWarping(false)
  }

  const handleLaunch = (app: GreekApp) => {
    if (launchingApp || stateRef.current.suppressClick) return
    triggerHaptic(10)
    if (app.available) {
      onRecordRecent?.(app.id)
    }

    if (
      prefReducedMotion ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      navigate(`/verify/${app.id}`)
      return
    }

    setLaunchingApp(app)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      navigate(`/verify/${app.id}`)
    }, ZOOM_DURATION_MS)
  }

  if (apps.length === 0) {
    return (
      <div className="empty-state">
        <p>{query ? t.home.emptyQuery(query) : t.home.emptyFilter}</p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onReset}>
          {t.home.resetFilters}
        </button>
      </div>
    )
  }

  const innerApps = apps.filter((app) => app.available)
  const outerApps = apps.filter((app) => !app.available)
  const launchingIsLive = launchingApp ? liveWebIds.has(launchingApp.id) : false

  return (
    <div className="orbit-wrap">
      <div
        ref={stageRef}
        className={`orbit-stage ${launchingApp ? 'is-launching' : ''} ${isWarping ? 'is-warping' : ''}`}
        aria-label={t.directoryView.orbitCenterLabel}
        onPointerDown={handleStagePointerDown}
      >
        <div className="orbit-ring orbit-ring-outer" aria-hidden="true" />
        <div ref={innerRingRef} className="orbit-ring orbit-ring-inner" aria-hidden="true" />

        <button
          type="button"
          className="orbit-core"
          onPointerDown={handleWarpStart}
          onPointerUp={handleWarpEnd}
          onPointerCancel={handleWarpEnd}
          onPointerLeave={handleWarpEnd}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              handleWarpStart()
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              handleWarpEnd()
            }
          }}
          onBlur={handleWarpEnd}
          aria-label={t.directoryView.orbitCenterLabel}
        >
          <span className="orbit-core-glow" aria-hidden="true" />
          <BrandLogo className="orbit-core-logo" highRes />
        </button>

        <div ref={outerLayerRef} className="orbit-layer orbit-layer-outer">
          {outerApps.map((app, index) => {
            const pos = getOrbitPosition(index, outerApps.length, 43.5, -90)
            const isSelected = launchingApp?.id === app.id
            const style = {
              left: pos.left,
              top: pos.top,
              '--item-index': index,
            } as CSSProperties

            return (
              <button
                key={app.id}
                type="button"
                style={style}
                className={`orbit-node is-outer ${isSelected ? 'is-selected' : ''} ${
                  favoriteIds?.has(app.id) ? 'is-favorite' : ''
                }`}
                onClick={() => handleLaunch(app)}
                aria-label={`${app.name} (${app.symbol}) — ${t.status.comingSoon}`}
                title={`${app.name} · ${t.status.comingSoon}`}
              >
                <span className="orbit-node-content">
                  <span className="orbit-glyph" aria-hidden="true">
                    {app.symbol}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <div ref={innerLayerRef} className="orbit-layer orbit-layer-inner">
          {innerApps.map((app, index) => {
            const isWebLive = liveWebIds.has(app.id)
            const isSelected = launchingApp?.id === app.id
            const pos = getOrbitPosition(index, innerApps.length, 23.5, -35)
            const style = {
              left: pos.left,
              top: pos.top,
              '--item-index': index,
            } as CSSProperties
            const statusText = isWebLive
              ? t.status.webLive
              : app.platforms.map(getPlatformLabel).join(' · ')

            return (
              <button
                key={app.id}
                type="button"
                style={style}
                className={`orbit-node is-inner ${isWebLive ? 'is-live' : 'is-ready'} ${
                  isSelected ? 'is-selected' : ''
                } ${favoriteIds?.has(app.id) ? 'is-favorite' : ''}`}
                onClick={() => handleLaunch(app)}
                aria-label={`${app.name} (${app.symbol}) — ${statusText}`}
                title={`${app.name} · ${statusText}`}
              >
                <span className="orbit-node-content">
                  <span className="orbit-glyph" aria-hidden="true">
                    {app.symbol}
                  </span>
                  <span className="orbit-label">{app.name}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {launchingApp && (
        <div className="orbit-portal-backdrop" aria-hidden="true">
          <div
            className={`orbit-portal-emblem ${
              launchingIsLive ? 'is-live' : launchingApp.available ? 'is-ready' : 'is-outer'
            }`}
          >
            <span className="orbit-portal-glyph">{launchingApp.symbol}</span>
            <span className="orbit-portal-name">{launchingApp.name}</span>
          </div>
        </div>
      )}

      <p className="orbit-hint">{t.directoryView.orbitHint}</p>
    </div>
  )
}
