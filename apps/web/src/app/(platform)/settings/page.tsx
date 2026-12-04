import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Configurações' };

export default function Page() {
  return (
    <PlannedFeature
      title="Configurações"
      description="Preferências pessoais e da conta."
      phase={10}
      phaseName="Production Readiness"
    />
  );
}
