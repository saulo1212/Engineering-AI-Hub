import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Consumo' };

export default function Page() {
  return (
    <PlannedFeature
      title="Consumo"
      description="Tokens, custos estimados e orçamentos."
      phase={4}
      phaseName="Project Knowledge Agent"
    />
  );
}
