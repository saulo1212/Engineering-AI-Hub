import { Construction } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { EmptyState } from './empty-state';

interface PlannedFeatureProps {
  readonly title: string;
  readonly description: string;
  readonly phase: number;
  readonly phaseName: string;
}

/** Explicit unavailability for areas implemented in later roadmap phases (no fake UI). */
export function PlannedFeature({ title, description, phase, phaseName }: PlannedFeatureProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <Badge tone="neutral">Planejado · Fase {String(phase).padStart(2, '0')}</Badge>
        </div>
        <p className="text-muted-foreground">{description}</p>
      </header>
      <Card>
        <EmptyState
          icon={Construction}
          title="Funcionalidade ainda não disponível"
          description={`Esta área será implementada na Fase ${String(phase).padStart(2, '0')} — ${phaseName}, conforme o roadmap oficial.`}
        />
      </Card>
    </div>
  );
}
