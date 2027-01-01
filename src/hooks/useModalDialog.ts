import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { lockBodyScroll } from '../services/scrollLock'

interface UseModalDialogOptions {
  onClose: () => void
  reducedMotion: boolean
  exitMs: number
  initialFocusRef?: RefObject<HTMLElement | null>
  focusableSelector?: string
}

const DEFAULT_FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useModalDialog({
  onClose,
  reducedMotion,
  exitMs,
  initialFocusRef,
  focusableSelector = DEFAULT_FOCUSABLE_SELECTOR,
}: UseModalDialogOptions) {
  const [closing, setClosing] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const timerRef = useRef<number | null>(null)

  const requestClose = useCallback(() => {
    if (closing) return
    if (reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose()
      return
    }
    setClosing(true)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      onClose()
    }, exitMs)
  }, [closing, exitMs, onClose, reducedMotion])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  // Reference-counted body scroll lock and focus restoration.
  useEffect(() => {
    const previousFocused = document.activeElement as HTMLElement | null
    const unlockScroll = lockBodyScroll()
    const target = initialFocusRef?.current ?? closeBtnRef.current
    target?.focus()

    return () => {
      unlockScroll()
      previousFocused?.focus?.()
    }
  }, [initialFocusRef])

  // Escape dismissal and Tab focus trap.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        requestClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (!dialogRef.current.contains(active)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [focusableSelector, requestClose])

  return { closing, dialogRef, closeBtnRef, requestClose }
}
