import {
  BookOpen,
  Bot,
  FolderKanban,
  History,
  House,
  type LucideIcon,
  MessagesSquare,
  Plug,
  Settings,
  ShieldCheck,
} from 'lucide-react';

export interface NavigationItem {
  readonly href: string;
  readonly label: string;
  readonly icon: LucideIcon;
}

/** Main navigation (PROJECT_SPEC.md §6 Sidebar). */
export const NAVIGATION: readonly NavigationItem[] = [
  { href: '/dashboard', label: 'Início', icon: House },
  { href: '/agents', label: 'Agentes', icon: Bot },
  { href: '/conversations', label: 'Conversas', icon: MessagesSquare },
  { href: '/projects', label: 'Projetos', icon: FolderKanban },
  { href: '/integrations', label: 'Integrações', icon: Plug },
  { href: '/knowledge', label: 'Conhecimento', icon: BookOpen },
  { href: '/history', label: 'Histórico', icon: History },
  { href: '/admin', label: 'Administração', icon: ShieldCheck },
  { href: '/settings', label: 'Configurações', icon: Settings },
];

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
