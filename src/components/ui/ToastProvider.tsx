import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { ToastContext, type ToastTone } from '../../i18n/toastContext'

interface ToastItem {
  id: number
  message: string
  tone: ToastTone
  closing: boolean
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null)
  const hideTimerRef = useRef<number | null>(null)
  const removeTimerRef = useRef<number | null>(null)
  const counterRef = useRef(0)

  const clearTimers = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
    if (removeTimerRef.current !== null) {
      window.clearTimeout(removeTimerRef.current)
      removeTimerRef.current = null
    }
  }, [])

  const showToast = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      clearTimers()
      counterRef.current += 1
      const id = counterRef.current
      setToast({ id, message, tone, closing: false })

      hideTimerRef.current = window.setTimeout(() => {
        setToast((current) => (current && current.id === id ? { ...current, closing: true } : current))
        removeTimerRef.current = window.setTimeout(() => {
          setToast((current) => (current && current.id === id ? null : current))
        }, 220)
      }, 2400)
    },
    [clearTimers],
  )

  useEffect(() => clearTimers, [clearTimers])

  const value = useMemo(() => ({ showToast }), [showToast])

  const Icon =
    toast?.tone === 'error' ? AlertCircle : toast?.tone === 'info' ? Info : CheckCircle2

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" role="status" aria-live="polite" aria-atomic="true">
        {toast && (
          <div
            key={toast.id}
            className={`toast-card is-${toast.tone} ${toast.closing ? 'is-closing' : ''}`}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
