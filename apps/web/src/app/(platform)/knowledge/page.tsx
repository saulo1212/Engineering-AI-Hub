import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Conhecimento' };

export default function Page() {
  return (
    <PlannedFeature
      title="Conhecimento"
      description="Fontes de conhecimento indexadas do projeto."
      phase={3}
      phaseName="Knowledge Engine"
    />
  );
}
