import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Administração' };

export default function Page() {
  return (
    <PlannedFeature
      title="Administração"
      description="Usuários, permissões, modelos, consumo e auditoria."
      phase={10}
      phaseName="Production Readiness"
    />
  );
}
