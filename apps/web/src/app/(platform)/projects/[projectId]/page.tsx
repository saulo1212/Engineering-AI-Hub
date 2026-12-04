import { ProjectDetail } from '@/components/projects/project-detail';

export default async function ProjectPage({ params }: PageProps<'/projects/[projectId]'>) {
  const { projectId } = await params;
  return <ProjectDetail projectId={projectId} />;
}
