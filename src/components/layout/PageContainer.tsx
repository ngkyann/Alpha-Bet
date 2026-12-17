import { useEffect, type ReactNode } from 'react'

interface PageContainerProps {
  title?: string
  narrow?: boolean
  className?: string
  children: ReactNode
}

export function PageContainer({
  title,
  narrow = false,
  className = '',
  children,
}: PageContainerProps) {
  useEffect(() => {
    if (title) {
      document.title = title
    }
  }, [title])

  const classes = ['container', narrow ? 'narrow' : '', className].filter(Boolean).join(' ')

  return <main className={classes}>{children}</main>
}
