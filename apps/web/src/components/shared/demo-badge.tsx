import { FlaskConical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

/** Mandatory label for any demonstration (simulated) data. */
export function DemoBadge({ label = 'Demonstração' }: { readonly label?: string }) {
  return (
    <Badge tone="warning" title="Dados simulados — não representam integrações ou execuções reais">
      <FlaskConical aria-hidden="true" className="size-3" />
      {label}
    </Badge>
  );
}
