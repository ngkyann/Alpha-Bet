import { useMemo } from 'react'
import { Copy, Share2 } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { useToast } from '../../hooks/useToast'
import { canUseNativeShare, shareOrCopy } from '../../services/shareUtils'

interface ShareActionButtonProps {
  title: string
  url?: string
}

export function ShareActionButton({ title, url }: ShareActionButtonProps) {
  const { t } = useLanguage()
  const { showToast } = useToast()
  const nativeShare = useMemo(() => canUseNativeShare(), [])

  const handleShareOrCopy = async () => {
    const outcome = await shareOrCopy({
      title,
      url: url ?? window.location.href,
    })
    if (outcome === 'copied') showToast(t.share.copiedLink, 'success')
    else if (outcome === 'failed') showToast(t.share.copyFailed, 'error')
  }

  return (
    <button type="button" className="btn btn-secondary btn-sm" onClick={handleShareOrCopy}>
      {nativeShare ? (
        <Share2 size={14} aria-hidden="true" />
      ) : (
        <Copy size={14} aria-hidden="true" />
      )}
      <span>{nativeShare ? t.shareNative.button : t.share.copyLink}</span>
    </button>
  )
}
