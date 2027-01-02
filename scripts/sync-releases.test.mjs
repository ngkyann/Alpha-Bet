import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  ensureBaseHrefHtml,
  ensureReturnWidgetHtml,
  normalizeVersion,
  parseAlphabetSource,
  parseTargetApp,
  pickAndroidAsset,
  pickWindowsAsset,
  renderAppsTableMarkdown,
  shouldUpdateWebBundle,
  updateReadmeFromManifest,
} from './sync-releases.mjs'

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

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

  it('renders README app table sorted by Greek order and updates markers preserving EOL', () => {
    const alphabetMap = parseAlphabetSource(`
      { id: 'alpha', name: 'Alpha', symbol: 'Α', lowercase: 'α', order: 1 },
      { id: 'theta', name: 'Theta', symbol: 'Θ', lowercase: 'θ', order: 8 },
    `)
    const manifest = {
      theta: {
        name: 'Theta',
        version: '1.2.0',
        repository: 'https://github.com/ngkyann/Theta',
        web: false,
        downloads: {
          android: 'https://github.com/ngkyann/Theta/releases/download/v1.2.0/Timepamine.apk',
          windows: false,
        },
      },
      alpha: {
        name: 'Alpha',
        version: '2.1.0',
        repository: 'https://github.com/ngkyann/Alpha',
        web: true,
        downloads: {
          android: 'https://github.com/ngkyann/Alpha/releases/download/v2.1.0/alpha.apk',
          windows: 'https://github.com/ngkyann/Alpha/releases/download/v2.1.0/alpha.exe',
        },
      },
    }

    const table = renderAppsTableMarkdown(manifest, alphabetMap)
    expect(table.indexOf('**Alpha**')).toBeLessThan(table.indexOf('**Theta**'))
    expect(table).toContain('`01` | `Α` | **Alpha** | `2.1.0` | Web (`/app/alpha/`), Android (`.apk`), Windows (`.exe`)')
    expect(table).toContain('`08` | `Θ` | **Theta** | `1.2.0` | Android (`.apk`)')

    const crlfReadme = [
      '# Title',
      '<!-- apps-table:start -->',
      'old table',
      '<!-- apps-table:end -->',
      '<!-- apps-manifest:start -->',
      'old json',
      '<!-- apps-manifest:end -->',
      'Footer',
    ].join('\r\n')

    const updated = updateReadmeFromManifest(crlfReadme, manifest, alphabetMap)
    expect(updated).toContain('\r\n| `01` | `Α` | **Alpha** | `2.1.0`')
    expect(updated).toContain('"version": "2.1.0"')
    expect(updated).toContain('\r\nFooter')
    expect(updated).not.toContain('old table')
    expect(updated).not.toContain('old json')
    expect(updated.replace(/\r\n/g, '')).not.toContain('\n')

    expect(updateReadmeFromManifest('# Plain README\n', manifest, alphabetMap)).toBe(
      '# Plain README\n',
    )
  })

  it('keeps README.md app versions in sync with manifest/apps.json', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'manifest', 'apps.json'), 'utf8'))
    const alphabetMap = parseAlphabetSource(
      fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'alphabet.ts'), 'utf8'),
    )
    const readme = fs.readFileSync(path.join(ROOT_DIR, 'README.md'), 'utf8')
    expect(updateReadmeFromManifest(readme, manifest, alphabetMap)).toBe(readme)
  })
})
