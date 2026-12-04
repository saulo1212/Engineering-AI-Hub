import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OidcLoginCard } from './oidc-login-card';

let searchParams = new URLSearchParams();
vi.mock('next/navigation', () => ({ useSearchParams: () => searchParams }));

describe('OidcLoginCard', () => {
  beforeEach(() => {
    searchParams = new URLSearchParams();
  });

  it('links to the API login with a safe return path', () => {
    searchParams = new URLSearchParams({ next: '/projects' });
    render(<OidcLoginCard />);
    expect(screen.getByRole('link', { name: /Entrar com SSO corporativo/ })).toHaveAttribute(
      'href',
      '/api/v1/auth/oidc/login?returnTo=%2Fprojects',
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('never forwards an external return path', () => {
    searchParams = new URLSearchParams({ next: '//evil.example.com' });
    render(<OidcLoginCard />);
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      '/api/v1/auth/oidc/login?returnTo=%2Fdashboard',
    );
  });

  it('explains a missing account link', () => {
    searchParams = new URLSearchParams({ error: 'oidc_not_linked' });
    render(<OidcLoginCard />);
    expect(screen.getByRole('alert')).toHaveTextContent(/não está vinculada/);
  });

  it('ignores unknown error codes instead of echoing them', () => {
    searchParams = new URLSearchParams({ error: '<script>alert(1)</script>' });
    render(<OidcLoginCard />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
