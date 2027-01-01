export interface ShortcutBinding {
  ctrl: boolean
  alt: boolean
  shift: boolean
  key: string
}

export const DEFAULT_FAV_TOGGLE_SHORTCUT: ShortcutBinding = {
  ctrl: true,
  alt: false,
  shift: false,
  key: 'b',
}

const RESERVED_SHORTCUTS = new Set([
  'ctrl+k',
  'ctrl+,',
  'ctrl+/',
  'ctrl+g',
  'ctrl+o',
])

const MODIFIER_KEYS = new Set(['control', 'shift', 'alt', 'meta'])

export function normalizeShortcutKey(rawKey: string): string {
  const lower = rawKey.toLowerCase()
  if (lower === ' ') return 'space'
  return lower
}

export function serializeShortcut(binding: ShortcutBinding): string {
  const parts: string[] = []
  if (binding.ctrl) parts.push('ctrl')
  if (binding.alt) parts.push('alt')
  if (binding.shift) parts.push('shift')
  parts.push(normalizeShortcutKey(binding.key))
  return parts.join('+')
}

export function parseShortcut(raw: string | null | undefined): ShortcutBinding | null {
  if (!raw || typeof raw !== 'string') return null
  const tokens = raw
    .toLowerCase()
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean)
  if (tokens.length < 2) return null

  const key = tokens[tokens.length - 1]
  if (!key || MODIFIER_KEYS.has(key)) return null

  const mods = new Set(tokens.slice(0, -1))
  const ctrl = mods.has('ctrl') || mods.has('meta') || mods.has('cmd')
  const alt = mods.has('alt')
  const shift = mods.has('shift')

  if (!ctrl && !alt) return null
  if (key.length > 1 && key !== 'space' && !/^f([1-9]|1[0-2])$/.test(key)) return null

  return { ctrl, alt, shift, key }
}

export function isReservedShortcut(binding: ShortcutBinding): boolean {
  return RESERVED_SHORTCUTS.has(serializeShortcut(binding))
}

export function matchesShortcut(event: KeyboardEvent, binding: ShortcutBinding): boolean {
  const ctrlPressed = event.ctrlKey || event.metaKey
  if (ctrlPressed !== binding.ctrl) return false
  if (event.altKey !== binding.alt) return false
  if (event.shiftKey !== binding.shift) return false
  return normalizeShortcutKey(event.key) === normalizeShortcutKey(binding.key)
}

export function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  const navWithUAData = navigator as Navigator & { userAgentData?: { platform?: string } }
  const platform = (navWithUAData.userAgentData?.platform ?? navigator.platform ?? '').toLowerCase()
  return platform.includes('mac') || /mac|iphone|ipad|ipod/i.test(navigator.userAgent)
}

export function getPrimaryModLabel(): string {
  return isMacPlatform() ? 'Cmd' : 'Ctrl'
}

export function formatShortcutParts(binding: ShortcutBinding): string[] {
  const parts: string[] = []
  if (binding.ctrl) parts.push(getPrimaryModLabel())
  if (binding.alt) parts.push(isMacPlatform() ? 'Option' : 'Alt')
  if (binding.shift) parts.push('Shift')
  const key = binding.key === 'space' ? 'Space' : binding.key.toUpperCase()
  parts.push(key)
  return parts
}

export function formatShortcut(binding: ShortcutBinding): string {
  return formatShortcutParts(binding).join('+')
}

export type CaptureShortcutResult =
  | { status: 'ignore' }
  | { status: 'cancel' }
  | { status: 'invalid' }
  | { status: 'reserved'; binding: ShortcutBinding }
  | { status: 'ok'; binding: ShortcutBinding }

export function captureShortcutFromEvent(event: KeyboardEvent): CaptureShortcutResult {
  const lower = event.key.toLowerCase()
  if (lower === 'escape') return { status: 'cancel' }
  if (MODIFIER_KEYS.has(lower)) return { status: 'ignore' }

  const key = normalizeShortcutKey(event.key)
  const ctrl = event.ctrlKey || event.metaKey
  const alt = event.altKey
  const shift = event.shiftKey

  if (!ctrl && !alt) return { status: 'invalid' }
  if (key.length > 1 && key !== 'space' && !/^f([1-9]|1[0-2])$/.test(key)) {
    return { status: 'invalid' }
  }

  const binding: ShortcutBinding = { ctrl, alt, shift, key }
  if (isReservedShortcut(binding)) {
    return { status: 'reserved', binding }
  }
  return { status: 'ok', binding }
}
