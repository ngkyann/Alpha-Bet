import { ArrowLeft } from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <PageContainer narrow title="Page not found — Alpha-Bet">
      <section className="panel-card message-panel">
        <span className="eyebrow">404 · NOT FOUND</span>
        <h1>This page doesn&apos;t exist.</h1>
        <p>The route you requested could not be found in Alpha-Bet.</p>
        <Button kind="link" to="/" variant="primary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to directory</span>
        </Button>
      </section>
    </PageContainer>
  )
}
