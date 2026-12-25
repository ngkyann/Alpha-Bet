import { Component, type ErrorInfo, type ReactNode } from 'react'
import { RotateCw } from 'lucide-react'
import { TRANSLATIONS } from '../../i18n/translations'

interface ErrorBoundaryProps {
  resetKey?: string
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  prevResetKey?: string
}

function getFallbackCopy() {
  try {
    const saved = localStorage.getItem('alpha-bet-lang')
    if (saved === 'vi' || saved === 'en') {
      return TRANSLATIONS[saved].error
    }
  } catch {
    // Ignore storage access errors.
  }
  const isVi = typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('vi')
  return TRANSLATIONS[isVi ? 'vi' : 'en'].error
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, prevResetKey: this.props.resetKey }

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { hasError: true }
  }

  static getDerivedStateFromProps(
    props: ErrorBoundaryProps,
    state: ErrorBoundaryState,
  ): Partial<ErrorBoundaryState> | null {
    if (props.resetKey !== state.prevResetKey) {
      return { hasError: false, prevResetKey: props.resetKey }
    }
    return null
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Alpha-Bet runtime error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      const copy = getFallbackCopy()
      return (
        <main className="container subpage-container">
          <section className="panel-card message-panel" role="alert">
            <span className="eyebrow">{copy.eyebrow}</span>
            <h1>{copy.title}</h1>
            <p>{copy.body}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              <RotateCw size={16} aria-hidden="true" />
              <span>{copy.reload}</span>
            </button>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
