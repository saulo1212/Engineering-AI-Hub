import type { Metadata } from 'next';
import { IntegrationCatalog } from '@/components/integrations/integration-catalog';

export const metadata: Metadata = { title: 'Integrações' };

export default function IntegrationsPage() {
  return <IntegrationCatalog />;
}
