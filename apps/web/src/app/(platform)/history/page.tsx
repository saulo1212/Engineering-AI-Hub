import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Histórico' };

export default function Page() {
  return (
    <PlannedFeature
      title="Histórico"
      description="Histórico de execuções de agentes, ferramentas e consumo."
      phase={4}
      phaseName="Project Knowledge Agent"
    />
  );
}
