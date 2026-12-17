import { Loader2 } from 'lucide-react'

interface LoadingProps {
  label?: string
}

export function Loading({ label = 'Checking availability...' }: LoadingProps) {
  return (
    <div className="loading-inline" role="status" aria-live="polite">
      <Loader2 size={16} className="spin" />
      <span>{label}</span>
    </div>
  )
}
