let activeLocks = 0
let savedOverflow = ''

/**
 * Reference-counted body scroll lock so swapping between modals
 * (e.g. Command Palette <-> Settings) never restores scroll prematurely.
 */
export function lockBodyScroll(): () => void {
  if (typeof document === 'undefined') return () => {}
  if (activeLocks === 0) {
    savedOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  activeLocks += 1

  let released = false
  return () => {
    if (released) return
    released = true
    activeLocks = Math.max(0, activeLocks - 1)
    if (activeLocks === 0) {
      document.body.style.overflow = savedOverflow
    }
  }
}
