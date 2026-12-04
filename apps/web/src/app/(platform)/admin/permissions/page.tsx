import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Permissões' };

export default function Page() {
  return (
    <PlannedFeature
      title="Permissões"
      description="Papéis e permissões por organização e projeto."
      phase={10}
      phaseName="Production Readiness"
    />
  );
}
