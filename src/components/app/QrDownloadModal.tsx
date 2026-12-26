import { QRCodeSVG } from 'qrcode.react'
import { Download, X } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { useModalDialog } from '../../hooks/useModalDialog'
import { usePreferences } from '../../hooks/usePreferences'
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
  const { closing, dialogRef, closeBtnRef, requestClose } = useModalDialog({
    onClose,
    reducedMotion,
    exitMs: EXIT_MS,
  })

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
