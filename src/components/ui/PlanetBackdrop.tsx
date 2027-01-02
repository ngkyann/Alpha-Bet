import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { usePreferences } from '../../hooks/usePreferences'
import type { AccentPreset } from '../../i18n/preferencesContext'

interface ShatterShardSpec {
  id: number
  clip: string
  dx: string
  dy: string
  rot: string
  delay: string
}

const SHATTER_SHARDS: readonly ShatterShardSpec[] = [
  { id: 0, clip: 'polygon(50% 50%, 50% 0%, 84% 8%, 74% 38%)', dx: '42%', dy: '-62%', rot: '38deg', delay: '0ms' },
  { id: 1, clip: 'polygon(50% 50%, 84% 8%, 100% 42%, 74% 48%)', dx: '72%', dy: '-28%', rot: '54deg', delay: '18ms' },
  { id: 2, clip: 'polygon(50% 50%, 100% 42%, 94% 78%, 68% 64%)', dx: '68%', dy: '34%', rot: '46deg', delay: '10ms' },
  { id: 3, clip: 'polygon(50% 50%, 94% 78%, 58% 100%, 54% 74%)', dx: '26%', dy: '68%', rot: '32deg', delay: '24ms' },
  { id: 4, clip: 'polygon(50% 50%, 58% 100%, 20% 92%, 34% 68%)', dx: '-34%', dy: '62%', rot: '-42deg', delay: '8ms' },
  { id: 5, clip: 'polygon(50% 50%, 20% 92%, 0% 56%, 28% 52%)', dx: '-70%', dy: '26%', rot: '-58deg', delay: '20ms' },
  { id: 6, clip: 'polygon(50% 50%, 0% 56%, 12% 16%, 32% 36%)', dx: '-64%', dy: '-36%', rot: '-48deg', delay: '12ms' },
  { id: 7, clip: 'polygon(50% 50%, 12% 16%, 50% 0%, 46% 28%)', dx: '-28%', dy: '-66%', rot: '-34deg', delay: '16ms' },
]

const SHATTER_DURATION_MS = 680

function PlanetVisual({ planet }: { planet: AccentPreset }) {
  return (
    <div className={`planet-body is-${planet}`}>
      {planet === 'saturn' && <span className="planet-ring is-back" aria-hidden="true" />}
      <div className="planet-sphere">
        <span className="planet-surface" aria-hidden="true" />
        <span className="planet-terminator" aria-hidden="true" />
        <span className="planet-rim" aria-hidden="true" />
      </div>
      {planet === 'saturn' && <span className="planet-ring is-front" aria-hidden="true" />}
      {planet === 'sun' && <span className="planet-corona" aria-hidden="true" />}
    </div>
  )
}

interface PlanetViewState {
  displayed: AccentPreset
  outgoing: AccentPreset | null
  txId: number
  calm: boolean
}

export function PlanetBackdrop() {
  const { accent, reducedMotion } = usePreferences()
  const [view, setView] = useState<PlanetViewState>({
    displayed: accent,
    outgoing: null,
    txId: 0,
    calm: false,
  })
  const timerRef = useRef<number | null>(null)

  const prefersReduced =
    reducedMotion ||
    (typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  if (view.displayed !== accent) {
    setView({
      displayed: accent,
      outgoing: prefersReduced ? null : view.displayed,
      txId: view.txId + 1,
      calm: prefersReduced,
    })
  }

  useEffect(() => {
    if (!view.outgoing) return
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    const activeTxId = view.txId
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      setView((current) =>
        current.txId === activeTxId ? { ...current, outgoing: null } : current,
      )
    }, SHATTER_DURATION_MS)

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [view.outgoing, view.txId])

  return (
    <div className={`planet-backdrop is-${view.displayed}`} aria-hidden="true">
      <div className="planet-anchor">
        <div className="planet-ambient-glow" />

        {view.outgoing && (
          <div key={`shatter-${view.txId}`} className={`planet-shatter is-${view.outgoing}`}>
            <span className="planet-shockwave" />

            {SHATTER_SHARDS.map((shard) => {
              const style = {
                clipPath: shard.clip,
                '--shard-dx': shard.dx,
                '--shard-dy': shard.dy,
                '--shard-rot': shard.rot,
                animationDelay: shard.delay,
              } as CSSProperties
              return (
                <div key={shard.id} className="planet-shard" style={style}>
                  <PlanetVisual planet={view.outgoing!} />
                </div>
              )
            })}

            <svg className="planet-cracks" viewBox="0 0 200 200" fill="none">
              <path d="M100 100 L102 62 L94 28 L100 0" />
              <path d="M100 100 L126 70 L148 44 L168 16" />
              <path d="M100 100 L142 94 L172 86 L200 84" />
              <path d="M100 100 L132 126 L160 144 L188 156" />
              <path d="M100 100 L106 138 L112 168 L116 200" />
              <path d="M100 100 L72 130 L56 158 L40 184" />
              <path d="M100 100 L56 106 L28 112 L0 112" />
              <path d="M100 100 L68 68 L44 50 L24 32" />
              <path d="M102 62 L126 70 L142 94 L132 126 L106 138 L72 130 L56 106 L68 68 Z" />
            </svg>
          </div>
        )}

        <div
          key={`active-${view.displayed}-${view.txId}`}
          className={`planet-slot ${view.txId > 0 ? (view.calm ? 'is-calm-fade' : 'is-zooming-in') : ''}`}
        >
          <div className="planet-float">
            <PlanetVisual planet={view.displayed} />
          </div>
        </div>
      </div>
    </div>
  )
}
