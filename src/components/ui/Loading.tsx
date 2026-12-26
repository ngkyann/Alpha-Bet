import { Loader2 } from 'lucide-react'

interface LoadingProps {
  label?: string
}

export function Loading({ label = '' }: LoadingProps) {
  return (
    <div className="loading-inline" role="status" aria-live="polite">
      <Loader2 size={16} className="spin" />
      {label && <span>{label}</span>}
    </div>
  )
}
