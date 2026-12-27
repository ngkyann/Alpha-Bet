import { ArrowLeft } from 'lucide-react'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { useLanguage } from '../hooks/useLanguage'

export function NotFoundPage() {
  const { t } = useLanguage()

  return (
    <PageContainer subpage title={t.titles.notFound} robots="noindex, nofollow">
      <div className="subpage-layout">
        <section className="panel-card message-panel">
          <span className="eyebrow">{t.notFound.eyebrow}</span>
          <h1>{t.notFound.title}</h1>
          <p>{t.notFound.body}</p>
          <Button kind="link" to="/" variant="primary">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{t.actions.backToDirectory}</span>
          </Button>
        </section>
        <EcosystemSidebar mode="directory" />
      </div>
    </PageContainer>
  )
}
