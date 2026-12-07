/** Explains credential references: the browser handles names of secrets, never their values. */
export function CredentialReferenceHint() {
  return (
    <>
      Nome da variável de ambiente do servidor que guarda o token (por exemplo,{' '}
      <code className="font-mono">EAH_SECRET_GITHUB_SANDBOX</code>). Nunca cole o token aqui: use um
      PAT fine-grained somente leitura (Contents e Metadata).
    </>
  );
}
