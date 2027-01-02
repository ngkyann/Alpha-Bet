import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const MANIFEST_PATH = path.join(ROOT_DIR, 'manifest', 'apps.json')
const README_PATH = path.join(ROOT_DIR, 'README.md')
const ALPHABET_PATH = path.join(ROOT_DIR, 'src', 'data', 'alphabet.ts')
const PUBLIC_APP_DIR = path.join(ROOT_DIR, 'public', 'app')
const README_APPS_TABLE_START = '<!-- apps-table:start -->'
const README_APPS_TABLE_END = '<!-- apps-table:end -->'
const README_APPS_MANIFEST_START = '<!-- apps-manifest:start -->'
const README_APPS_MANIFEST_END = '<!-- apps-manifest:end -->'
const API_TIMEOUT_MS = 15_000
const DOWNLOAD_TIMEOUT_MS = 120_000

export function parseTargetApp(argv) {
  const idx = argv.indexOf('--app')
  if (idx === -1) return null
  const next = argv[idx + 1]
  if (!next || next.startsWith('-')) {
    throw new Error('Missing app id value after --app')
  }
  return next.toLowerCase()
}

const args = new Set(process.argv.slice(2))
const CHECK_ONLY = args.has('--check')
const FORCE_SYNC = args.has('--force')

export function parseGitHubRepo(repositoryUrl) {
  if (!repositoryUrl) return null
  try {
    const parsed = new URL(repositoryUrl)
    if (parsed.hostname.toLowerCase() !== 'github.com') return null
    const segments = parsed.pathname.split('/').filter(Boolean)
    if (segments.length < 2) return null
    return { owner: segments[0], repo: segments[1].replace(/\.git$/i, '') }
  } catch {
    return null
  }
}

export function normalizeVersion(tagName) {
  const cleaned = String(tagName || '').trim()
  const match = cleaned.match(/(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?)/)
  if (match) return match[1]
  return cleaned.replace(/^(?:version[_-]?|release[_-]?|v)/i, '')
}

export function pickAndroidAsset(assets) {
  const apks = assets.filter((a) => a.name.toLowerCase().endsWith('.apk'))
  if (apks.length === 0) return null
  const universal = apks.find((a) => !/(arm64|armeabi|x86|x64)/i.test(a.name))
  if (universal) return universal
  const arm64 = apks.find((a) => /arm64/i.test(a.name))
  return arm64 || apks[0]
}

export function pickWindowsAsset(assets) {
  const msi = assets.find((a) => a.name.toLowerCase().endsWith('.msi'))
  if (msi) return msi
  const exe = assets.find((a) => a.name.toLowerCase().endsWith('.exe'))
  if (exe) return exe
  return assets.find((a) => /win/i.test(a.name) && a.name.toLowerCase().endsWith('.zip')) || null
}

export function pickWebZipAsset(assets) {
  return (
    assets.find((a) => /web/i.test(a.name) && a.name.toLowerCase().endsWith('.zip')) || null
  )
}

export function shouldUpdateWebBundle({
  isWebApp,
  hasWebAsset,
  forceSync,
  localWebVersion,
  latestVersion,
  storedWebTag,
  releaseTag,
}) {
  if (!isWebApp || !hasWebAsset) return false
  if (forceSync || localWebVersion === null) return true
  if (storedWebTag && releaseTag && storedWebTag === releaseTag) return false
  return localWebVersion !== latestVersion
}

function findWebRoot(dir) {
  const indexPath = path.join(dir, 'index.html')
  if (fs.existsSync(indexPath)) {
    const html = fs.readFileSync(indexPath, 'utf8')
    if (
      fs.existsSync(path.join(dir, 'flutter_bootstrap.js')) ||
      fs.existsSync(path.join(dir, 'main.dart.js')) ||
      html.includes('flutter') ||
      html.includes('id="root"') ||
      /<script[^>]+type="module"/i.test(html)
    ) {
      return dir
    }
  }
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const found = findWebRoot(path.join(dir, entry.name))
    if (found) return found
  }
  return null
}

function extractZip(zipPath, destDir) {
  fs.mkdirSync(destDir, { recursive: true })
  if (process.platform === 'win32') {
    execFileSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${destDir.replace(/'/g, "''")}' -Force`,
      ],
      { stdio: 'pipe' },
    )
    return
  }
  execFileSync('unzip', ['-qo', zipPath, '-d', destDir], { stdio: 'pipe' })
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name)
    const dstPath = path.join(dst, entry.name)
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath)
    } else {
      fs.copyFileSync(srcPath, dstPath)
    }
  }
}

async function fetchLatestRelease(repo) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Alpha-Bet-Release-Sync',
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  const res = await fetch(`https://api.github.com/repos/${repo.owner}/${repo.repo}/releases/latest`, {
    headers,
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
  })
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${repo.owner}/${repo.repo}`)
  }
  return res.json()
}

async function downloadFile(url, destPath) {
  const headers = { 'User-Agent': 'Alpha-Bet-Release-Sync' }
  if (process.env.GITHUB_TOKEN) {
    try {
      if (new URL(url).hostname === 'api.github.com') {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
      }
    } catch {
      // Skip Authorization header on malformed URLs.
    }
  }
  const res = await fetch(url, {
    headers,
    redirect: 'follow',
    signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
  })
  if (!res.ok) {
    throw new Error(`Download failed (${res.status}): ${url}`)
  }
  if (!res.body) {
    throw new Error(`Empty response body while downloading: ${url}`)
  }
  await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(destPath))
}

export function ensureBaseHrefHtml(html, appId) {
  const expectedBase = `<base href="/app/${appId}/">`
  if (html.includes(expectedBase)) return html
  if (/<base\s+href="[^"]*"\s*\/?>/i.test(html)) {
    return html.replace(/<base\s+href="[^"]*"\s*\/?>/i, expectedBase)
  }
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head[^>]*>/i, (match) => `${match}\n  ${expectedBase}`)
  }
  return html
}

const RETURN_WIDGET_SCRIPT = '<script src="/alpha-bet-return.js" defer></script>'

export function ensureReturnWidgetHtml(html) {
  if (html.includes('/alpha-bet-return.js')) return html
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `  ${RETURN_WIDGET_SCRIPT}\n</body>`)
  }
  return `${html}\n${RETURN_WIDGET_SCRIPT}\n`
}

function ensureBaseHref(indexHtmlPath, appId) {
  const html = fs.readFileSync(indexHtmlPath, 'utf8')
  const updated = ensureReturnWidgetHtml(ensureBaseHrefHtml(html, appId))
  if (updated !== html) {
    fs.writeFileSync(indexHtmlPath, updated, 'utf8')
  }
}

function readLocalWebVersion(appId) {
  const versionPath = path.join(PUBLIC_APP_DIR, appId, 'version.json')
  if (!fs.existsSync(versionPath)) return null
  try {
    const data = JSON.parse(fs.readFileSync(versionPath, 'utf8'))
    return typeof data.version === 'string' ? normalizeVersion(data.version) : null
  } catch {
    return null
  }
}

async function syncWebBundle(appId, webAsset, latestVersion) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), `alpha-bet-${appId}-`))
  const zipPath = path.join(tmpRoot, webAsset.name)
  const extractDir = path.join(tmpRoot, 'extracted')
  const targetDir = path.join(PUBLIC_APP_DIR, appId)
  const stagingDir = path.join(PUBLIC_APP_DIR, `.staging-${appId}`)
  const backupDir = path.join(PUBLIC_APP_DIR, `.backup-${appId}`)

  try {
    console.log(`  ↓ Downloading ${webAsset.name} (${(webAsset.size / 1048576).toFixed(1)} MB)...`)
    await downloadFile(webAsset.browser_download_url, zipPath)

    console.log(`  ↳ Extracting ${webAsset.name}...`)
    extractZip(zipPath, extractDir)

    const webRoot = findWebRoot(extractDir)
    if (!webRoot) {
      throw new Error(`Could not locate web app index.html inside ${webAsset.name}`)
    }

    ensureBaseHref(path.join(webRoot, 'index.html'), appId)

    fs.rmSync(stagingDir, { recursive: true, force: true })
    copyDirRecursive(webRoot, stagingDir)

    // Ensure version.json reflects the release version if missing or older.
    const stagedVersionPath = path.join(stagingDir, 'version.json')
    if (fs.existsSync(stagedVersionPath)) {
      try {
        const versionObj = JSON.parse(fs.readFileSync(stagedVersionPath, 'utf8'))
        if (normalizeVersion(versionObj.version) !== latestVersion) {
          console.log(`  ℹ Staged version.json reports ${versionObj.version} (release tag: ${latestVersion})`)
        }
      } catch {
        // Leave file as packaged if non-JSON.
      }
    }

    fs.rmSync(backupDir, { recursive: true, force: true })
    if (fs.existsSync(targetDir)) {
      fs.renameSync(targetDir, backupDir)
    }
    try {
      fs.renameSync(stagingDir, targetDir)
      fs.rmSync(backupDir, { recursive: true, force: true })
    } catch (swapError) {
      if (fs.existsSync(backupDir) && !fs.existsSync(targetDir)) {
        fs.renameSync(backupDir, targetDir)
      }
      throw swapError
    }

    console.log(`  ✓ Updated public/app/${appId}/ to v${latestVersion}`)
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true })
    fs.rmSync(stagingDir, { recursive: true, force: true })
    if (fs.existsSync(targetDir)) {
      fs.rmSync(backupDir, { recursive: true, force: true })
    }
  }
}

export function parseAlphabetSource(source) {
  const map = new Map()
  const pattern = /id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*symbol:\s*'([^']+)',\s*lowercase:\s*'[^']+',\s*order:\s*(\d+)/g
  let match
  while ((match = pattern.exec(source)) !== null) {
    map.set(match[1].toLowerCase(), {
      id: match[1].toLowerCase(),
      name: match[2],
      symbol: match[3],
      order: Number(match[4]),
    })
  }
  return map
}

function getFileExtLabel(url) {
  if (typeof url !== 'string' || !url) return null
  try {
    const pathname = new URL(url).pathname.toLowerCase()
    const match = pathname.match(/(\.(?:apk|msi|exe|zip))$/)
    return match ? match[1] : null
  } catch {
    return null
  }
}

export function formatPlatformsSummary(appId, entry) {
  const parts = []
  if (entry.web) {
    parts.push(`Web (\`/app/${appId}/\`)`)
  }
  if (entry.downloads?.android) {
    const ext = getFileExtLabel(entry.downloads.android) || '.apk'
    parts.push(`Android (\`${ext}\`)`)
  }
  if (entry.downloads?.windows) {
    const ext = getFileExtLabel(entry.downloads.windows) || '.msi'
    parts.push(`Windows (\`${ext}\`)`)
  }
  return parts.length > 0 ? parts.join(', ') : '—'
}

export function renderAppsTableMarkdown(manifest, alphabetMap = new Map()) {
  const entries = Object.entries(manifest).sort(([idA], [idB]) => {
    const orderA = alphabetMap.get(idA.toLowerCase())?.order ?? Number.MAX_SAFE_INTEGER
    const orderB = alphabetMap.get(idB.toLowerCase())?.order ?? Number.MAX_SAFE_INTEGER
    if (orderA !== orderB) return orderA - orderB
    return idA.localeCompare(idB)
  })

  const lines = [
    '| Order | Letter | App | Version | Platforms | Repository |',
    '| --- | --- | --- | --- | --- | --- |',
  ]

  for (const [appId, entry] of entries) {
    const meta = alphabetMap.get(appId.toLowerCase())
    const orderLabel = meta ? String(meta.order).padStart(2, '0') : '—'
    const symbolLabel = meta ? meta.symbol : '—'
    const versionLabel = entry.version ? `\`${entry.version}\`` : '—'
    const platformsLabel = formatPlatformsSummary(appId, entry)
    const repo = parseGitHubRepo(entry.repository)
    const repoLabel = repo
      ? `[${repo.owner}/${repo.repo}](${entry.repository})`
      : entry.repository || '—'
    lines.push(
      `| \`${orderLabel}\` | \`${symbolLabel}\` | **${entry.name}** | ${versionLabel} | ${platformsLabel} | ${repoLabel} |`,
    )
  }

  return lines.join('\n')
}

function replaceMarkerBlock(content, startMarker, endMarker, body, eol) {
  const startIdx = content.indexOf(startMarker)
  const endIdx = content.indexOf(endMarker)
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return content
  const normalizedBody = body.replace(/\r?\n/g, eol)
  const before = content.slice(0, startIdx + startMarker.length)
  const after = content.slice(endIdx)
  return `${before}${eol}${normalizedBody}${eol}${after}`
}

export function updateReadmeFromManifest(readmeContent, manifest, alphabetMap = new Map()) {
  const eol = readmeContent.includes('\r\n') ? '\r\n' : '\n'
  const tableMd = renderAppsTableMarkdown(manifest, alphabetMap)
  const manifestBlock = `\`\`\`json\n${JSON.stringify(manifest, null, 2)}\n\`\`\``
  let updated = replaceMarkerBlock(
    readmeContent,
    README_APPS_TABLE_START,
    README_APPS_TABLE_END,
    tableMd,
    eol,
  )
  updated = replaceMarkerBlock(
    updated,
    README_APPS_MANIFEST_START,
    README_APPS_MANIFEST_END,
    manifestBlock,
    eol,
  )
  return updated
}

function syncReadmeWithManifest(manifest, checkOnly) {
  if (!fs.existsSync(README_PATH)) return false
  const alphabetMap = fs.existsSync(ALPHABET_PATH)
    ? parseAlphabetSource(fs.readFileSync(ALPHABET_PATH, 'utf8'))
    : new Map()
  const currentReadme = fs.readFileSync(README_PATH, 'utf8')
  const nextReadme = updateReadmeFromManifest(currentReadme, manifest, alphabetMap)
  if (nextReadme === currentReadme) return false
  if (checkOnly) {
    console.log('  • README.md is out of sync with manifest/apps.json')
    return true
  }
  fs.writeFileSync(README_PATH, nextReadme, 'utf8')
  console.log('✓ Updated README.md')
  return true
}

async function main() {
  const targetAppFilter = parseTargetApp(process.argv.slice(2))
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  let changed = false

  for (const [appId, entry] of Object.entries(manifest)) {
    if (targetAppFilter && appId.toLowerCase() !== targetAppFilter) continue
    const repo = parseGitHubRepo(entry.repository)
    if (!repo) continue

    console.log(`Checking ${entry.name} (${repo.owner}/${repo.repo})...`)
    const release = await fetchLatestRelease(repo)
    const latestVersion = normalizeVersion(release.tag_name)
    const assets = Array.isArray(release.assets) ? release.assets : []
    const localWebVersion = entry.web ? readLocalWebVersion(appId) : null
    const versionChanged = entry.version !== latestVersion

    const androidAsset = pickAndroidAsset(assets)
    const windowsAsset = pickWindowsAsset(assets)
    const webAsset = entry.web ? pickWebZipAsset(assets) : null

    const prevAndroid = entry.downloads?.android ?? false
    const prevWindows = entry.downloads?.windows ?? false
    const nextAndroid = androidAsset ? androidAsset.browser_download_url : versionChanged ? false : prevAndroid
    const nextWindows = windowsAsset ? windowsAsset.browser_download_url : versionChanged ? false : prevWindows

    if (versionChanged && !androidAsset && prevAndroid) {
      console.warn(`  ⚠ No Android APK asset found in ${release.tag_name} (was configured on v${entry.version})`)
    }
    if (versionChanged && !windowsAsset && prevWindows) {
      console.warn(`  ⚠ No Windows asset found in ${release.tag_name} (was configured on v${entry.version})`)
    }
    if (versionChanged && entry.web && !webAsset) {
      console.warn(`  ⚠ No web ZIP asset found in ${release.tag_name} (keeping existing /app/${appId}/ build)`)
    }

    const androidChanged = prevAndroid !== nextAndroid
    const windowsChanged = prevWindows !== nextWindows
    const webNeedsUpdate = shouldUpdateWebBundle({
      isWebApp: Boolean(entry.web),
      hasWebAsset: Boolean(webAsset),
      forceSync: FORCE_SYNC,
      localWebVersion,
      latestVersion,
      storedWebTag: entry.webTag,
      releaseTag: release.tag_name,
    })

    if (!versionChanged && !androidChanged && !windowsChanged && !webNeedsUpdate) {
      console.log(`  ✓ Already up to date (v${latestVersion})`)
      continue
    }

    console.log(
      `  • Update detected: manifest v${entry.version} → v${latestVersion}` +
        (entry.web ? ` (local web: ${localWebVersion ?? 'missing'})` : ''),
    )

    if (CHECK_ONLY) {
      changed = true
      continue
    }

    if (webNeedsUpdate && webAsset) {
      await syncWebBundle(appId, webAsset, latestVersion)
      entry.webTag = release.tag_name
    }

    entry.version = latestVersion
    entry.downloads = {
      android: nextAndroid,
      windows: nextWindows,
    }
    changed = true
  }

  if (!CHECK_ONLY && changed) {
    fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
    console.log('✓ Updated manifest/apps.json')
  }

  const readmeChanged = syncReadmeWithManifest(manifest, CHECK_ONLY)

  if (CHECK_ONLY && (changed || readmeChanged)) {
    console.log('Updates are available.')
    process.exitCode = 1
  }
}

const isMain =
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) {
  main().catch((error) => {
    console.error('Release sync failed:', error.message)
    process.exit(1)
  })
}
