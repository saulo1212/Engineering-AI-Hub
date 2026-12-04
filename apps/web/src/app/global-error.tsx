'use client';

export default function GlobalError({
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body
        style={{ background: '#0d0e16', color: '#f8fafc', fontFamily: 'system-ui', padding: 48 }}
      >
        <h1>Ocorreu um erro inesperado.</h1>
        <p>Tente novamente. Se o problema persistir, contate o suporte.</p>
        <button type="button" onClick={reset}>
          Tentar novamente
        </button>
      </body>
    </html>
  );
}
