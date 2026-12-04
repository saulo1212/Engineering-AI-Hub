import type { Metadata } from 'next';
import { ProjectList } from '@/components/projects/project-list';

export const metadata: Metadata = { title: 'Projetos' };

export default function ProjectsPage() {
  return <ProjectList />;
}
