import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Conversas' };

export default function Page() {
  return (
    <PlannedFeature
      title="Conversas"
      description="Conversas contextualizadas por projeto e agente."
      phase={4}
      phaseName="Project Knowledge Agent"
    />
  );
}
