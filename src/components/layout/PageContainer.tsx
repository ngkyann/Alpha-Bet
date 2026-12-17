import { useEffect, type ReactNode } from 'react'

interface PageContainerProps {
  title?: string
  subpage?: boolean
  className?: string
  children: ReactNode
}

export function PageContainer({
  title,
  subpage = false,
  className = '',
  children,
}: PageContainerProps) {
  useEffect(() => {
    if (title) {
      document.title = title
    }
  }, [title])

  const classes = ['container', 'page-enter', subpage ? 'subpage-container' : '', className]
    .filter(Boolean)
    .join(' ')

  return <main className={classes}>{children}</main>
}
