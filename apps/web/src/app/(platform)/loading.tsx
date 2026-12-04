import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_KEYS = ['s1', 's2', 's3', 's4', 's5'] as const;

export default function PlatformLoading() {
  return (
    <div role="status" className="space-y-6" aria-busy="true" aria-label="Carregando">
      <Skeleton className="h-12 w-80" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} className="h-40" />
        ))}
      </div>
      <Skeleton className="h-96" />
    </div>
  );
}
