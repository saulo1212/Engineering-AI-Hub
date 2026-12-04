import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Auditoria' };

export default function Page() {
  return (
    <PlannedFeature
      title="Auditoria"
      description="Eventos de auditoria da organização."
      phase={10}
      phaseName="Production Readiness"
    />
  );
}
