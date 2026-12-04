import type { ReactNode } from 'react';
import { DemoBanner } from '@/components/layout/demo-banner';
import { MobileMenuButton } from '@/components/layout/mobile-menu-button';
import { Sidebar } from '@/components/layout/sidebar';

export default function PlatformLayout({ children }: { readonly children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2"
      >
        Pular para o conteúdo
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <DemoBanner />
        <div className="flex items-center px-4 pt-4 lg:hidden">
          <MobileMenuButton />
        </div>
        <main id="main-content" className="flex-1 px-4 py-6 sm:px-8 lg:px-12 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
