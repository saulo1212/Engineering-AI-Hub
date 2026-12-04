'use client';

import { FlaskConical } from 'lucide-react';
import { useSystemInfo } from '@/hooks/use-api';

/** Global, always-visible notice whenever the API runs in demonstration mode. */
export function DemoBanner() {
  const info = useSystemInfo();
  if (!info.data?.demoMode) return null;
  return (
    <div
      role="status"
      className="flex items-center gap-2 border-b border-warning/25 bg-warning/10 px-6 py-2 text-xs text-warning"
    >
      <FlaskConical aria-hidden="true" className="size-4 shrink-0" />
      <span>
        <strong className="font-semibold">Modo demonstração.</strong> Integrações, métricas e
        respostas de agentes marcadas como “Demonstração” ou “Simulada” são dados fictícios e não
        representam sistemas reais.
      </span>
    </div>
  );
}
