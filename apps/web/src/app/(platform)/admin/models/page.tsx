import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Modelos' };

export default function Page() {
  return (
    <PlannedFeature
      title="Modelos"
      description="Provedores de IA, modelos homologados e roteamento."
      phase={4}
      phaseName="Project Knowledge Agent"
    />
  );
}
