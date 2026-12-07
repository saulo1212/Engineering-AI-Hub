import type { Metadata } from 'next';
import { ConnectionDetail } from '@/components/integrations/connection-detail';

export const metadata: Metadata = { title: 'Integração' };

export default async function ConnectionPage({
  params,
}: PageProps<'/integrations/connections/[connectionId]'>) {
  const { connectionId } = await params;
  return <ConnectionDetail connectionId={connectionId} />;
}
