import { ArrowLeft } from 'lucide-react'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <PageContainer subpage title="Page not found — Alpha-Bet">
      <div className="subpage-layout">
        <section className="panel-card message-panel">
          <span className="eyebrow">404 · NOT FOUND</span>
          <h1>This page doesn&apos;t exist.</h1>
          <p>The route you requested could not be found in Alpha-Bet.</p>
          <Button kind="link" to="/" variant="primary">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to directory</span>
          </Button>
        </section>
        <EcosystemSidebar mode="directory" />
      </div>
    </PageContainer>
  )
}
