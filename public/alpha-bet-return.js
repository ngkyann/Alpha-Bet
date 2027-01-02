/**
 * Virtual floating "Return to Alpha-Bet" button injected by Alpha-Bet into
 * hosted web sub-apps (e.g. /app/alpha/) without modifying the sub-app source.
 * Uses Shadow DOM to stay completely isolated from Flutter Web styles and events.
 */
;(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  if (window.__alphaBetReturnMounted) return
  window.__alphaBetReturnMounted = true

  var STORAGE_KEY = 'alpha-bet-return-pos'
  var DRAG_THRESHOLD_PX = 6

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value)
    } catch {
      // Ignore storage write errors.
    }
  }

  function getLang() {
    var saved = readStorage('alpha-bet-lang')
    if (saved === 'vi' || saved === 'en') return saved
    return (navigator.language || '').toLowerCase().indexOf('vi') === 0 ? 'vi' : 'en'
  }

  function getLabel() {
    return getLang() === 'vi' ? 'Quay về Alpha-Bet' : 'Back to Alpha-Bet'
  }

  function isDarkMode() {
    var saved = readStorage('alpha-bet-theme')
    if (saved === 'dark') return true
    if (saved === 'light') return false
    return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  }

  function isReducedMotion() {
    if (readStorage('alpha-bet-motion') === 'reduced') return true
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }

  function getAccentColors(dark) {
    var accent = readStorage('alpha-bet-accent') || 'neptune'
    var map = {
      neptune: dark ? { solid: '#9aa8ff', soft: 'rgba(154,168,255,0.55)' } : { solid: '#4f61c4', soft: 'rgba(79,97,196,0.45)' },
      indigo: dark ? { solid: '#9aa8ff', soft: 'rgba(154,168,255,0.55)' } : { solid: '#4f61c4', soft: 'rgba(79,97,196,0.45)' },
      sun: dark ? { solid: '#ffb454', soft: 'rgba(255,180,84,0.55)' } : { solid: '#c96a1b', soft: 'rgba(201,106,27,0.45)' },
      gold: dark ? { solid: '#ffb454', soft: 'rgba(255,180,84,0.55)' } : { solid: '#c96a1b', soft: 'rgba(201,106,27,0.45)' },
      mercury: dark ? { solid: '#56d3ff', soft: 'rgba(86,211,255,0.55)' } : { solid: '#0f82a8', soft: 'rgba(15,130,168,0.45)' },
      cyan: dark ? { solid: '#56d3ff', soft: 'rgba(86,211,255,0.55)' } : { solid: '#0f82a8', soft: 'rgba(15,130,168,0.45)' },
      mars: dark ? { solid: '#ff8b78', soft: 'rgba(255,139,120,0.55)' } : { solid: '#c4412c', soft: 'rgba(196,65,44,0.45)' },
      jupiter: dark ? { solid: '#f0b284', soft: 'rgba(240,178,132,0.55)' } : { solid: '#a65f30', soft: 'rgba(166,95,48,0.45)' },
      saturn: dark ? { solid: '#f0d788', soft: 'rgba(240,215,136,0.55)' } : { solid: '#9c7926', soft: 'rgba(156,121,38,0.45)' },
      venus: dark ? { solid: '#cca8ff', soft: 'rgba(204,168,255,0.55)' } : { solid: '#7a4fd1', soft: 'rgba(122,79,209,0.45)' },
      violet: dark ? { solid: '#cca8ff', soft: 'rgba(204,168,255,0.55)' } : { solid: '#7a4fd1', soft: 'rgba(122,79,209,0.45)' },
      aurora: dark ? { solid: '#cca8ff', soft: 'rgba(204,168,255,0.55)' } : { solid: '#7a4fd1', soft: 'rgba(122,79,209,0.45)' },
    }
    return map[accent] || map.neptune
  }

  function buildStyles(dark) {
    var accentColors = getAccentColors(dark)
    var transitionRule = isReducedMotion()
      ? '  transition: none;'
      : '  transition: opacity 180ms ease, box-shadow 180ms ease, border-color 180ms ease;'
    return [
      '.ab-return {',
      '  position: fixed;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  height: 38px;',
      '  padding: 0 11px 0 8px;',
      '  border-radius: 999px;',
      '  border: 1px solid ' + (dark ? 'rgba(255,255,255,0.18)' : 'rgba(34,39,49,0.16)') + ';',
      '  background: ' + (dark ? 'rgba(27,31,38,0.84)' : 'rgba(255,255,255,0.86)') + ';',
      '  color: ' + (dark ? '#e6ebf2' : '#222731') + ';',
      '  box-shadow: 0 6px 20px rgba(0,0,0,' + (dark ? '0.42' : '0.16') + ');',
      '  backdrop-filter: blur(12px);',
      '  -webkit-backdrop-filter: blur(12px);',
      '  font: 600 12px/1 system-ui, -apple-system, "Segoe UI", sans-serif;',
      '  text-decoration: none;',
      '  letter-spacing: -0.01em;',
      '  opacity: 0.78;',
      '  cursor: grab;',
      '  pointer-events: auto;',
      '  touch-action: none;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      transitionRule,
      '}',
      '.ab-return:hover, .ab-return:focus-visible {',
      '  opacity: 1;',
      '  border-color: ' + accentColors.soft + ';',
      '  box-shadow: 0 8px 24px rgba(0,0,0,' + (dark ? '0.52' : '0.22') + ');',
      '}',
      '.ab-return:focus-visible {',
      '  outline: 2px solid ' + accentColors.solid + ';',
      '  outline-offset: 2px;',
      '}',
      '.ab-return.is-dragging {',
      '  opacity: 1;',
      '  cursor: grabbing;',
      '  transition: none;',
      '}',
      '.ab-logo {',
      '  width: 22px;',
      '  height: 22px;',
      '  border-radius: 6px;',
      '  object-fit: contain;',
      '  pointer-events: none;',
      '  display: block;',
      '}',
      '.ab-arrow {',
      '  width: 14px;',
      '  height: 14px;',
      '  flex-shrink: 0;',
      '  pointer-events: none;',
      '}',
      '.ab-text {',
      '  pointer-events: none;',
      '  white-space: nowrap;',
      '}',
      '@media (max-width: 640px) {',
      '  .ab-return { height: 38px; padding: 0 9px 0 7px; gap: 4px; }',
      '  .ab-text { display: none; }',
      '}',
    ].join('\n')
  }

  function clampPosition(x, y, width, height) {
    var margin = 10
    var maxX = Math.max(margin, window.innerWidth - width - margin)
    var maxY = Math.max(margin, window.innerHeight - height - margin)
    return {
      x: Math.min(Math.max(margin, x), maxX),
      y: Math.min(Math.max(margin, y), maxY),
    }
  }

  function readSavedPosition() {
    var raw = readStorage(STORAGE_KEY)
    if (!raw) return null
    try {
      var parsed = JSON.parse(raw)
      if (
        parsed &&
        typeof parsed.x === 'number' &&
        typeof parsed.y === 'number' &&
        Number.isFinite(parsed.x) &&
        Number.isFinite(parsed.y)
      ) {
        return parsed
      }
    } catch {
      // Ignore invalid position JSON.
    }
    return null
  }

  function mount() {
    if (!document.body || document.getElementById('alpha-bet-return-host')) return

    var host = document.createElement('div')
    host.id = 'alpha-bet-return-host'
    host.style.cssText =
      'position:fixed;z-index:2147483647;top:0;left:0;width:0;height:0;pointer-events:none;'

    var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host

    var style = document.createElement('style')
    style.textContent = buildStyles(isDarkMode())

    var link = document.createElement('a')
    var label = getLabel()
    link.href = '/'
    link.className = 'ab-return'
    link.setAttribute('aria-label', label)
    link.title = label
    link.draggable = false

    var svgNs = 'http://www.w3.org/2000/svg'
    var arrow = document.createElementNS(svgNs, 'svg')
    arrow.setAttribute('viewBox', '0 0 24 24')
    arrow.setAttribute('fill', 'none')
    arrow.setAttribute('stroke', 'currentColor')
    arrow.setAttribute('stroke-width', '2.2')
    arrow.setAttribute('stroke-linecap', 'round')
    arrow.setAttribute('stroke-linejoin', 'round')
    arrow.setAttribute('aria-hidden', 'true')
    arrow.classList.add('ab-arrow')
    var path = document.createElementNS(svgNs, 'path')
    path.setAttribute('d', 'M19 12H5M12 19l-7-7 7-7')
    arrow.appendChild(path)

    var logo = document.createElement('img')
    logo.className = 'ab-logo'
    logo.src = '/assets/images/alpha-bet-logo-192.png'
    logo.alt = ''
    logo.setAttribute('aria-hidden', 'true')
    logo.draggable = false

    var text = document.createElement('span')
    text.className = 'ab-text'
    text.textContent = 'Alpha-Bet'

    link.appendChild(arrow)
    link.appendChild(logo)
    link.appendChild(text)

    shadow.appendChild(style)
    shadow.appendChild(link)
    document.body.appendChild(host)

    function applyThemeAndLang() {
      style.textContent = buildStyles(isDarkMode())
      var nextLabel = getLabel()
      link.setAttribute('aria-label', nextLabel)
      link.title = nextLabel
    }

    if (window.matchMedia) {
      var colorMedia = window.matchMedia('(prefers-color-scheme: dark)')
      if (colorMedia.addEventListener) {
        colorMedia.addEventListener('change', applyThemeAndLang)
      }
      var motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
      if (motionMedia.addEventListener) {
        motionMedia.addEventListener('change', applyThemeAndLang)
      }
    }

    window.addEventListener('storage', function (e) {
      if (
        e.key === 'alpha-bet-theme' ||
        e.key === 'alpha-bet-lang' ||
        e.key === 'alpha-bet-accent' ||
        e.key === 'alpha-bet-motion' ||
        e.key === null
      ) {
        applyThemeAndLang()
      }
    })

    function applyPosition(rawX, rawY) {
      var rect = link.getBoundingClientRect()
      var w = rect.width || 110
      var h = rect.height || 38
      var pos = clampPosition(rawX, rawY, w, h)
      link.style.left = pos.x + 'px'
      link.style.top = pos.y + 'px'
      return pos
    }

    var saved = readSavedPosition()
    if (saved) {
      applyPosition(saved.x, saved.y)
    } else {
      var rect = link.getBoundingClientRect()
      var defaultW = rect.width || 112
      applyPosition(window.innerWidth - defaultW - 14, Math.round(window.innerHeight * 0.48))
    }

    var dragging = false
    var activePointerId = null
    var moved = false
    var startX = 0
    var startY = 0
    var originX = 0
    var originY = 0

    function onPointerMove(e) {
      if (!dragging || e.pointerId !== activePointerId) return
      var dx = e.clientX - startX
      var dy = e.clientY - startY
      if (!moved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
        moved = true
        link.classList.add('is-dragging')
      }
      if (moved) {
        applyPosition(originX + dx, originY + dy)
      }
    }

    function onPointerUp(e) {
      if (!dragging || e.pointerId !== activePointerId) return
      dragging = false
      activePointerId = null
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      if (link.releasePointerCapture) {
        try {
          link.releasePointerCapture(e.pointerId)
        } catch {
          // Ignore if pointer capture was already released.
        }
      }
      if (moved) {
        link.classList.remove('is-dragging')
        var rect = link.getBoundingClientRect()
        var savedPos = applyPosition(rect.left, rect.top)
        writeStorage(STORAGE_KEY, JSON.stringify(savedPos))
      }
    }

    link.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      if (activePointerId !== null) return
      activePointerId = e.pointerId
      dragging = true
      moved = false
      startX = e.clientX
      startY = e.clientY
      var rect = link.getBoundingClientRect()
      originX = rect.left
      originY = rect.top
      if (link.setPointerCapture) {
        try {
          link.setPointerCapture(e.pointerId)
        } catch {
          // Ignore unsupported pointer capture.
        }
      }
      window.addEventListener('pointermove', onPointerMove)
      window.addEventListener('pointerup', onPointerUp)
      window.addEventListener('pointercancel', onPointerUp)
    })

    link.addEventListener('click', function (e) {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    })

    window.addEventListener('resize', function () {
      var rect = link.getBoundingClientRect()
      applyPosition(rect.left, rect.top)
    })
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true })
  } else {
    mount()
  }
})()
