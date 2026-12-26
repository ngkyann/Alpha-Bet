import { describe, expect, it } from 'vitest'
import {
  ensureBaseHrefHtml,
  ensureReturnWidgetHtml,
  normalizeVersion,
  parseTargetApp,
  pickAndroidAsset,
  pickWindowsAsset,
  shouldUpdateWebBundle,
} from './sync-releases.mjs'

describe('sync-releases helpers', () => {
  it('picks preferred Android and Windows assets and normalizes versions', () => {
    expect(normalizeVersion('v1.5.2')).toBe('1.5.2')
    expect(
      pickAndroidAsset([
        { name: 'app-x86_64-release.apk' },
        { name: 'app-arm64-v8a-release.apk' },
      ])?.name,
    ).toBe('app-arm64-v8a-release.apk')
    expect(
      pickAndroidAsset([
        { name: 'app-arm64-v8a-release.apk' },
        { name: 'Alpha.apk' },
      ])?.name,
    ).toBe('Alpha.apk')
    expect(
      pickWindowsAsset([
        { name: 'alpha-win.zip' },
        { name: 'alpha.msi' },
      ])?.name,
    ).toBe('alpha.msi')
  })

  it('inserts or replaces <base href> safely', () => {
    expect(ensureBaseHrefHtml('<html><head><title>App</title></head></html>', 'alpha')).toContain(
      '<base href="/app/alpha/">',
    )
    expect(
      ensureBaseHrefHtml('<html><head><base href="/"></head></html>', 'alpha'),
    ).toContain('<base href="/app/alpha/">')
  })

  it('injects virtual return button script exactly once', () => {
    const injected = ensureReturnWidgetHtml('<html><body><main></main></body></html>')
    expect(injected).toContain('<script src="/alpha-bet-return.js" defer></script>')
    expect(ensureReturnWidgetHtml(injected)).toBe(injected)
  })

  it('validates --app argument safely', () => {
    expect(parseTargetApp([])).toBeNull()
    expect(parseTargetApp(['--app', 'Alpha'])).toBe('alpha')
    expect(() => parseTargetApp(['--app'])).toThrow()
    expect(() => parseTargetApp(['--app', '--force'])).toThrow()
  })

  it('prevents infinite re-download when webTag already matches release tag', () => {
    expect(
      shouldUpdateWebBundle({
        isWebApp: true,
        hasWebAsset: true,
        forceSync: false,
        localWebVersion: '1.2.0',
        latestVersion: '1.2.1',
        storedWebTag: 'v1.2.1',
        releaseTag: 'v1.2.1',
      }),
    ).toBe(false)

    expect(
      shouldUpdateWebBundle({
        isWebApp: true,
        hasWebAsset: true,
        forceSync: false,
        localWebVersion: '1.2.0',
        latestVersion: '1.2.2',
        storedWebTag: 'v1.2.1',
        releaseTag: 'v1.2.2',
      }),
    ).toBe(true)
  })
})
