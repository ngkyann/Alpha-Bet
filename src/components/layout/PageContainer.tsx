import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE_META } from '../../data/navigation'
import { useRouteActive } from '../../i18n/routeActiveContext'

const DEFAULT_DESCRIPTION =
  'Alpha-Bet — central hub for discovering, opening, and downloading applications in the Alpha ecosystem.'

interface PageContainerProps {
  title?: string
  description?: string
  robots?: string
  subpage?: boolean
  className?: string
  children: ReactNode
}

function setMetaContent(selector: string, attribute: 'property' | 'name', key: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(selector)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attribute, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

export function PageContainer({
  title,
  description,
  robots,
  subpage = false,
  className = '',
  children,
}: PageContainerProps) {
  const { pathname } = useLocation()
  const isRouteActive = useRouteActive()

  useEffect(() => {
    if (!isRouteActive) return
    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
    const canonicalUrl = `${SITE_META.siteUrl}${normalizedPath}`

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonicalLink) {
      canonicalLink = document.createElement('link')
      canonicalLink.setAttribute('rel', 'canonical')
      document.head.appendChild(canonicalLink)
    }
    canonicalLink.setAttribute('href', canonicalUrl)
    setMetaContent('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)

    if (title) {
      document.title = title
      setMetaContent('meta[property="og:title"]', 'property', 'og:title', title)
      setMetaContent('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    }

    const metaDesc = description ?? DEFAULT_DESCRIPTION
    setMetaContent('meta[name="description"]', 'name', 'description', metaDesc)
    setMetaContent('meta[property="og:description"]', 'property', 'og:description', metaDesc)
    setMetaContent('meta[name="twitter:description"]', 'name', 'twitter:description', metaDesc)

    const robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (robots) {
      setMetaContent('meta[name="robots"]', 'name', 'robots', robots)
    } else if (robotsMeta) {
      robotsMeta.remove()
    }
  }, [description, isRouteActive, pathname, robots, title])

  const classes = ['container', 'page-enter', subpage ? 'subpage-container' : '', className]
    .filter(Boolean)
    .join(' ')

  return <main className={classes}>{children}</main>
}
