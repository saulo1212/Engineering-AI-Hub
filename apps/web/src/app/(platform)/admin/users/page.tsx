import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Usuários' };

export default function Page() {
  return (
    <PlannedFeature
      title="Usuários"
      description="Gestão de usuários e memberships."
      phase={10}
      phaseName="Production Readiness"
    />
  );
}
