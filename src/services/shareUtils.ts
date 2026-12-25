export interface SharePayload {
  title: string
  text?: string
  url: string
}

export function canUseNativeShare(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false
  }
  const navWithUAData = navigator as Navigator & { userAgentData?: { mobile?: boolean } }
  if (navWithUAData.userAgentData?.mobile === true) return true
  if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
    return true
  }
  return /android|iphone|ipad|ipod/i.test(navigator.userAgent)
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed'

/**
 * Opens the native OS share sheet on supporting mobile browsers; falls back to
 * clipboard copy on desktop or unsupported browsers.
 */
export async function shareOrCopy(payload: SharePayload): Promise<ShareOutcome> {
  if (canUseNativeShare()) {
    try {
      await navigator.share(payload)
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled'
      }
      // Fall through to clipboard copy if share rejects unexpectedly.
    }
  }

  try {
    await navigator.clipboard.writeText(payload.url)
    return 'copied'
  } catch {
    return 'failed'
  }
}
