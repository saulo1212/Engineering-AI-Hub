import type { Metadata } from 'next';
import { PlannedFeature } from '@/components/shared/planned-feature';

export const metadata: Metadata = { title: 'Repositórios indexados' };

export default function Page() {
  return (
    <PlannedFeature
      title="Repositórios indexados"
      description="Repositórios, branches e status de indexação."
      phase={3}
      phaseName="Knowledge Engine"
    />
  );
}
