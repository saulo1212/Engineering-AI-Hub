import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Documentos indexados' };

export default function Page() {
  return (
    <PlannedFeature
      title="Documentos indexados"
      description="Documentos, versões e chunks indexados."
      phase={3}
      phaseName="Knowledge Engine"
    />
  );
}
