import { useCallback, useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Download, X } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { usePreferences } from '../../hooks/usePreferences'
import { lockBodyScroll } from '../../services/scrollLock'
import { IconButton } from '../ui/IconButton'

interface QrDownloadModalProps {
  open: boolean
  appName: string
  fileName: string
  url: string
  onClose: () => void
}

const EXIT_MS = 200

export function QrDownloadModal({
  open,
  appName,
  fileName,
  url,
  onClose,
}: QrDownloadModalProps) {
  if (!open) return null
  return (
    <QrDownloadDialog
      appName={appName}
      fileName={fileName}
      url={url}
      onClose={onClose}
    />
  )
}

function QrDownloadDialog({
  appName,
  fileName,
  url,
  onClose,
}: Omit<QrDownloadModalProps, 'open'>) {
  const { t } = useLanguage()
  const { reducedMotion } = usePreferences()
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
    }, EXIT_MS)
  }, [closing, onClose, reducedMotion])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    const previousFocused = document.activeElement as HTMLElement | null
    const unlockScroll = lockBodyScroll()
    closeBtnRef.current?.focus()

    return () => {
      unlockScroll()
      previousFocused?.focus?.()
    }
  }, [])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [requestClose])

  return (
    <div
      className={`sheet-backdrop ${closing ? 'is-closing' : 'is-open'}`}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <section
        ref={dialogRef}
        className={`quick-sheet qr-modal ${closing ? 'is-closing' : 'is-open'}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.share.qrTitle(appName)}
      >
        <div className="sheet-top-bar">
          <span className="sheet-index">{fileName}</span>
          <IconButton
            ref={closeBtnRef}
            label={t.share.closeQr}
            onClick={requestClose}
          >
            <X size={18} />
          </IconButton>
        </div>

        <h2 className="qr-title">{t.share.qrTitle(appName)}</h2>
        <p className="qr-subtitle">{t.share.qrSubtitle}</p>

        <div className="qr-frame">
          <QRCodeSVG
            value={url}
            size={188}
            level="M"
            marginSize={2}
            bgColor="#ffffff"
            fgColor="#181c24"
          />
        </div>

        <div className="sheet-secondary-row">
          <a
            href={url}
            download={fileName}
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            <Download size={15} aria-hidden="true" />
            <span>{t.actions.download}</span>
          </a>
          <button type="button" className="btn btn-secondary btn-sm" onClick={requestClose}>
            {t.actions.done}
          </button>
        </div>
      </section>
    </div>
  )
}
