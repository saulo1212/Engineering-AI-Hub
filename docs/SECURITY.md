# Engineering AI Hub — Security & Governance

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | Security & Governance |
| Version | 1.0.0 |
| Status | Proposed |
| Application Type | Internal Corporate AI Platform |
| Security Strategy | Defense in Depth |
| Access Strategy | Zero Trust Principles |
| Governance Model | Human-in-the-loop |
| Default Integration Mode | Read-only |
| Development Agent | Claude Code |

Este documento estabelece os requisitos obrigatórios de segurança, privacidade e governança do Engineering AI Hub.

Todas as funcionalidades deverão respeitar estas políticas desde a primeira fase de desenvolvimento.

A implantação corporativa dependerá da aprovação das equipes responsáveis por segurança da informação, infraestrutura, arquitetura e privacidade.

---

## 2. Security Objectives

Os principais objetivos de segurança são:

- Proteger informações corporativas.
- Proteger código-fonte proprietário.
- Preservar a confidencialidade dos projetos.
- Impedir acessos não autorizados.
- Garantir isolamento entre organizações e projetos.
- Proteger credenciais de integrações.
- Impedir exposição de dados sensíveis aos LLMs.
- Mitigar ataques de prompt injection.
- Controlar a execução de ferramentas.
- Garantir rastreabilidade das operações.
- Controlar custos e consumo de recursos.
- Preservar o controle humano.
- Atender às políticas corporativas e aos requisitos aplicáveis da LGPD.

Segurança não deverá ser tratada como uma etapa isolada do desenvolvimento.

---

## 3. Security Principles

A arquitetura deverá respeitar os seguintes princípios:

- Secure by Default.
- Security by Design.
- Privacy by Design.
- Defense in Depth.
- Least Privilege.
- Zero Trust.
- Separation of Duties.
- Explicit Authorization.
- Fail Secure.
- Data Minimization.
- Human-in-the-loop.
- Continuous Monitoring.
- Accountability.

Nenhum componente deverá receber permissões superiores às necessárias para executar sua responsabilidade.

Em caso de falha na validação de permissões, a operação deverá ser bloqueada.

---

## 4. Security Architecture

```mermaid
flowchart TB
    USER["Corporate User"]
    IDP["Corporate Identity Provider"]
    WEB["Next.js Application"]
    API["NestJS API"]

    AUTH["Authentication"]
    RBAC["RBAC"]
    ACL["Resource Authorization"]
    POLICY["Security Policy Engine"]

    AI["AI Agent Engine"]
    RAG["Knowledge Engine"]
    MCP["MCP Tool Gateway"]
    CONNECTORS["Integration Engine"]

    DLP["Sensitive Data Protection"]
    LLM["Approved LLM Providers"]
    CORP["Corporate Systems"]
    DB["PostgreSQL / pgvector"]

    AUDIT["Audit and Monitoring"]

    USER --> WEB
    WEB --> IDP
    WEB --> API

    API --> AUTH
    AUTH --> RBAC
    RBAC --> ACL
    ACL --> POLICY

    POLICY --> AI

    AI --> RAG
    AI --> MCP
    AI --> CONNECTORS

    RAG --> DB
    RAG --> DLP

    MCP --> CORP
    CONNECTORS --> CORP

    MCP --> DLP
    CONNECTORS --> DLP

    DLP --> LLM

    AUTH --> AUDIT
    POLICY --> AUDIT
    AI --> AUDIT
    MCP --> AUDIT
```

Os agentes não deverão possuir acesso direto e irrestrito aos sistemas corporativos.

Toda operação deverá passar pelas camadas de autorização, validação, controle de execução e auditoria.

---

## 5. Threat Model

O projeto deverá manter um modelo de ameaças atualizado.

### Protected Assets

- Código-fonte.
- Documentação corporativa.
- Regras de negócio.
- Dados de usuários.
- Credenciais.
- Tokens OAuth.
- Configurações de infraestrutura.
- Logs operacionais.
- Métricas.
- Traces.
- Embeddings.
- Histórico de conversas.
- Prompts internos.
- Resultados de agentes.
- Dados de auditoria.

### Primary Threats

| Threat | Mitigation |
|---|---|
| Unauthorized access | OIDC, RBAC e autorização por recurso |
| Cross-project data leakage | Isolamento e filtros obrigatórios |
| Prompt injection | Políticas externas ao LLM e validação de ferramentas |
| Credential exposure | Secret Manager e sanitização |
| Sensitive data leakage | Classificação, minimização e DLP |
| Excessive agent permissions | Least privilege e tool allowlists |
| Unauthorized tool execution | Tool Gateway e aprovação humana |
| Malicious documents | Validação, parsing seguro e isolamento |
| SSRF | Destinos autorizados e controle de egress |
| Supply chain compromise | Dependency scanning e lockfiles |
| Excessive resource consumption | Rate limiting e execution budgets |
| Incorrect AI recommendations | Evidências, avaliações e revisão humana |
| Outdated permissions | Permission synchronization |
| Compromised integration | Revogação de credenciais e isolamento |

Utilizar STRIDE e referências do OWASP para orientar revisões de ameaças.

---

## 6. Identity and Authentication

### Authentication Strategy

Utilizar OpenID Connect com um provedor de identidade corporativo homologado.

Provedores previstos:

- Microsoft Entra ID.
- Keycloak.
- Outros provedores OIDC aprovados.

Microsoft Entra ID será a opção preferencial quando compatível com a infraestrutura corporativa.

### Authentication Requirements

- Authorization Code Flow com PKCE.
- Validação de issuer.
- Validação de audience.
- Validação de assinatura.
- Validação de expiração.
- Validação de nonce e state quando aplicável.
- Rotação de sessões.
- Revogação de acesso.
- Logout seguro.
- MFA conforme política corporativa.

Não implementar autenticação própria baseada em senhas quando houver um provedor corporativo disponível.

### Session Management

- Cookies HttpOnly.
- Cookies Secure em ambientes HTTPS.
- SameSite adequado ao fluxo de autenticação.
- Expiração configurável.
- Proteção contra session fixation.
- Revogação de sessões.
- Proteção contra CSRF.

Evitar armazenar access tokens ou refresh tokens corporativos no localStorage.

---

## 7. Role-Based Access Control

O Engineering AI Hub deverá utilizar RBAC combinado com autorização por recurso.

### Proposed Roles

| Role | Responsibility |
|---|---|
| Organization Admin | Administração organizacional |
| Project Admin | Administração de projetos autorizados |
| Tech Lead | Planejamento e revisão técnica |
| Developer | Utilização dos agentes autorizados |
| DevOps Engineer | Consultas operacionais autorizadas |
| Security Auditor | Consulta de auditorias autorizadas |
| Viewer | Acesso restrito de leitura |

### Permission Model

As permissões deverão ser granulares.

Exemplos:

```text
organization.read
organization.manage

project.read
project.manage

repository.read
repository.index

knowledge.read
knowledge.manage

integration.read
integration.configure
integration.synchronize

agent.execute
agent.configure

conversation.read
conversation.create
conversation.delete

devops.logs.read
devops.metrics.read
devops.traces.read
devops.kubernetes.read

planning.export
planning.publish

approval.request
approval.review

audit.read

usage.read
usage.manage
```

As permissões efetivas deverão ser calculadas pelo backend.

Não confiar em roles ou permissões recebidas diretamente do frontend.

---

## 8. Resource-Level Authorization

RBAC não será suficiente para garantir isolamento completo.

Toda operação deverá validar:

- User ID.
- Organization ID.
- Project ID.
- Resource ID.
- Integration ID.
- Requested permission.
- Data classification.
- Source access policy.

```mermaid
flowchart TD
    A["Incoming Request"]
    B["Validate Identity"]
    C["Validate Organization"]
    D["Validate Project Membership"]
    E["Validate Resource Access"]
    F["Validate Requested Permission"]
    G["Validate Data Policy"]
    H{"Authorized?"}
    I["Execute Operation"]
    J["Deny and Audit"]

    A --> B --> C --> D --> E --> F --> G --> H
    H -->|Yes| I
    H -->|No| J
```

### Mandatory Rules

- Não confiar em identificadores enviados pelo cliente.
- Validar ownership dos recursos.
- Prevenir IDOR e BOLA.
- Aplicar autorização em todos os endpoints.
- Aplicar autorização em todas as ferramentas.
- Aplicar autorização antes de recuperar documentos.
- Aplicar autorização antes de transmitir respostas.
- Revalidar permissões em operações assíncronas.

A interface não deverá ser considerada uma barreira de segurança.

---

## 9. Organization and Project Isolation

Todos os recursos corporativos deverão estar associados a uma organização e, quando aplicável, a um projeto.

### Isolation Scope

- Repositories.
- Documents.
- Document chunks.
- Embeddings.
- Conversations.
- Messages.
- Agent executions.
- Integration configurations.
- Dependency graphs.
- Cached results.
- Usage records.
- Audit records.
- Background jobs.

### Database Isolation

Utilizar filtros obrigatórios por organização e projeto.

Avaliar PostgreSQL Row-Level Security como camada adicional de proteção.

Quando utilizado, o RLS deverá ser validado considerando Prisma, connection pooling, transações e usuários de banco.

Não permitir que consultas vetoriais recuperem documentos de projetos não autorizados.

### Cache Isolation

As chaves de cache deverão considerar:

- Organization ID.
- Project ID.
- User ID ou permission scope.
- Resource ID.
- Permission version.

Invalidar caches quando houver alterações de permissões.

---

## 10. Data Classification

Todo conteúdo processado deverá possuir uma classificação de segurança.

| Classification | Description |
|---|---|
| Public | Informações públicas |
| Internal | Informações de uso interno |
| Confidential | Código e documentação corporativa restrita |
| Restricted | Informações altamente sensíveis |

### Processing Policy

| Classification | Indexing | External LLM |
|---|---|---|
| Public | Allowed | Approved providers |
| Internal | Authorized | Approved providers |
| Confidential | Explicit authorization | Specifically approved providers |
| Restricted | Denied by default | Denied by default |

A classificação deverá ser determinada por políticas corporativas e metadados confiáveis.

O LLM não poderá decidir autonomamente a classificação definitiva de uma informação.

---

## 11. Sensitive Data Protection

O Engineering AI Hub deverá impedir a exposição indevida de informações sensíveis.

### Restricted Data

Não enviar aos LLMs:

- Dados de pacientes.
- Informações clínicas identificáveis.
- Prontuários.
- Dados pessoais sensíveis.
- Credenciais.
- Access tokens.
- Refresh tokens.
- API keys.
- Private keys.
- Certificados privados.
- Senhas.
- Segredos de infraestrutura.
- Dados financeiros pessoais não autorizados.

A mesma restrição deverá ser aplicada a:

- Embedding providers.
- Reranking providers.
- Evaluation services.
- Observability services.
- MCP servers.
- External integrations.

### Data Sanitization Pipeline

```mermaid
flowchart TD
    A["Raw Content"]
    B["Data Classification"]
    C["Secret Detection"]
    D["Sensitive Data Detection"]
    E["Policy Validation"]
    F{"Allowed?"}
    G["Redaction / Minimization"]
    H["Sanitized Content"]
    I["Block and Audit"]

    A --> B --> C --> D --> E --> F
    F -->|Yes| G --> H
    F -->|No| I
```

### Proposed Technologies

Avaliar conforme necessidade:

- Gitleaks.
- TruffleHog.
- Microsoft Presidio.
- Corporate DLP solutions.
- Structured data filtering.
- Custom redaction policies.

Nenhuma ferramenta de detecção deverá ser considerada suficiente isoladamente.

---

## 12. LGPD and Privacy Governance

A plataforma deverá considerar os requisitos aplicáveis da Lei Geral de Proteção de Dados.

### Privacy Principles

- Finalidade.
- Adequação.
- Necessidade.
- Transparência.
- Segurança.
- Prevenção.
- Responsabilização.

### Mandatory Requirements

- Processar somente dados necessários.
- Documentar a finalidade do tratamento.
- Identificar os responsáveis pelo tratamento.
- Definir bases legais com a área responsável.
- Controlar compartilhamento com terceiros.
- Definir políticas de retenção.
- Permitir exclusão conforme requisitos aplicáveis.
- Registrar operações relevantes.
- Avaliar transferências internacionais de dados.
- Avaliar fornecedores de inteligência artificial.
- Manter documentação de privacidade.

### Healthcare Context

Em ambientes corporativos relacionados à saúde:

- Não utilizar dados reais de pacientes durante o desenvolvimento.
- Não indexar prontuários.
- Não consultar bases clínicas através dos agentes.
- Não enviar informações clínicas identificáveis aos LLMs.
- Não utilizar logs contendo dados de pacientes sem tratamento e autorização.
- Utilizar dados sintéticos para testes e demonstrações.

A plataforma deverá permanecer restrita ao contexto de engenharia de software autorizado.

A conformidade deverá ser validada pelas áreas jurídica, privacidade e segurança da organização.

---

## 13. Credential and Secret Management

Nenhuma credencial deverá ser armazenada diretamente no código-fonte.

### Approved Secret Storage

Avaliar soluções corporativas como:

- Azure Key Vault.
- AWS Secrets Manager.
- Google Secret Manager.
- HashiCorp Vault.
- Kubernetes External Secrets.

### Credential Categories

- OAuth credentials.
- API keys.
- Integration tokens.
- Database credentials.
- LLM provider credentials.
- MCP credentials.
- Encryption keys.
- Service account credentials.

### Mandatory Rules

- Utilizar credenciais de menor privilégio.
- Preferir credenciais temporárias.
- Implementar rotação.
- Permitir revogação.
- Registrar utilização sem registrar valores secretos.
- Isolar credenciais por ambiente.
- Restringir acesso aos secrets.
- Nunca enviar credenciais aos LLMs.
- Nunca incluir credenciais em prompts.
- Nunca registrar credenciais em logs.

### Local Development

Utilizar:

```text
.env
.env.local
.env.example
```

Somente arquivos de exemplo sem valores sensíveis deverão ser versionados.

---

## 14. Corporate Integration Security

Todas as integrações deverão possuir políticas independentes de autorização.

| Integration | Authentication | Default Access |
|---|---|---|
| GitHub | GitHub App | Read-only |
| GitLab | OAuth / Scoped Token | Read-only |
| Azure DevOps | Entra ID / Supported Token | Read-only |
| Jira | OAuth 2.0 | Read-only |
| Confluence | OAuth 2.0 | Read-only |
| Kubernetes | Restricted Service Account | Read-only |
| Jenkins | Restricted API Token | Read-only |
| OpenObserve | Approved Credentials | Read-only |
| Microsoft Teams | Microsoft Graph | Restricted |
| Slack | OAuth | Restricted |

As estratégias deverão ser validadas conforme a versão e configuração das ferramentas corporativas.

### Integration Requirements

- Minimum required scopes.
- Credential isolation.
- Resource allowlists.
- TLS.
- Request timeouts.
- Rate limiting.
- Retry policies.
- Audit logging.
- Credential rotation.
- Permission synchronization.
- Connection revocation.

Sempre que possível, preservar as permissões individuais existentes no sistema de origem.

Quando forem utilizadas contas de serviço compartilhadas, implementar controles adicionais para impedir ampliação indevida de acesso.

---

## 15. Git Repository Security

### Authorized Operations

- List authorized repositories.
- Read authorized files.
- Read commits.
- Read branches.
- Read pull requests.
- Read repository metadata.
- Read approved dependency information.

### Disabled by Default

- Create commits.
- Push changes.
- Merge pull requests.
- Delete branches.
- Modify repository permissions.
- Modify repository settings.
- Create access tokens.

### Indexing Exclusions

Não indexar automaticamente:

```text
.env
.env.*
*.pem
*.key
*.p12
*.pfx
*.jks
*.keystore
node_modules/
dist/
build/
coverage/
.git/
```

A exclusão por extensão não substitui a inspeção de conteúdo.

Configurações adicionais deverão ser aplicadas por projeto e repositório.

---

## 16. Jira and Confluence Security

### Jira

Permitir inicialmente:

- Consultar projetos autorizados.
- Consultar issues autorizadas.
- Consultar histórias e requisitos.
- Consultar critérios de aceite.
- Consultar comentários autorizados.
- Consultar dependências entre tarefas.

### Confluence

Permitir inicialmente:

- Consultar espaços autorizados.
- Consultar páginas autorizadas.
- Consultar documentação técnica.
- Consultar arquitetura.
- Consultar regras de negócio.
- Consultar runbooks.

### Restrictions

- Preservar restrições de páginas e issues.
- Não ampliar permissões através da indexação.
- Não disponibilizar espaços privados para usuários não autorizados.
- Não indexar anexos indiscriminadamente.
- Sincronizar alterações de permissões.
- Remover conteúdo cujo acesso tenha sido revogado.

A criação ou atualização de issues pelo Planning Agent deverá exigir aprovação humana.

---

## 17. Kubernetes Security

O DevOps Agent deverá utilizar credenciais Kubernetes restritas.

### Allowed Resources

Conforme autorização:

- Pods.
- Deployments.
- ReplicaSets.
- StatefulSets.
- Services.
- Events.
- Jobs.
- CronJobs.
- HorizontalPodAutoscalers.

O acesso deverá ser limitado aos namespaces autorizados.

### Prohibited Operations

- Read Kubernetes Secrets.
- Execute commands inside containers.
- Delete resources.
- Modify workloads.
- Restart deployments.
- Scale deployments.
- Execute rollbacks.
- Modify RBAC.
- Modify network policies.
- Access privileged containers.
- Create service accounts.

### RBAC Strategy

Utilizar Roles e RoleBindings com permissões específicas por namespace.

Permitir somente verbos necessários, como:

```text
get
list
watch
```

O acesso a logs de pods deverá possuir autorização específica e política de sanitização.

Não utilizar permissões cluster-admin.

Não disponibilizar kubeconfig ao LLM.

---

## 18. OpenObserve Security

O OpenObserve será utilizado como fonte operacional do DevOps Agent e como ferramenta de observabilidade da plataforma.

### Authorized Capabilities

- Search authorized logs.
- Query authorized metrics.
- Query authorized traces.
- Aggregate errors.
- Identify operational patterns.
- Correlate incidents.
- Analyze service latency.

### Query Controls

Cada consulta deverá validar:

- Organization.
- Project.
- Environment.
- Stream.
- Service.
- Time range.
- Result limit.
- Query timeout.
- User permissions.

### Data Protection

Antes de enviar resultados ao LLM:

1. Filtrar registros autorizados.
2. Limitar quantidade de resultados.
3. Agregar informações.
4. Remover credenciais.
5. Remover dados pessoais.
6. Remover informações clínicas.
7. Aplicar limites de contexto.
8. Registrar metadados da consulta.

### Restrictions

- Não permitir consultas ilimitadas.
- Não permitir acesso irrestrito a streams.
- Não indexar indiscriminadamente logs no pgvector.
- Não disponibilizar credenciais ao agente.
- Não permitir alteração de configurações.
- Não permitir exclusão de streams.
- Não permitir alterações de retenção.

Consultas produzidas pelo LLM deverão passar por validação antes da execução.

---

## 19. MCP Security Architecture

O Model Context Protocol deverá operar através de uma camada controlada de execução.

```mermaid
flowchart TD
    A["AI Agent"]
    B["Tool Registry"]
    C["Tool Allowlist"]
    D["Permission Validator"]
    E["Input Schema Validation"]
    F["Risk Classification"]
    G["Execution Budget"]
    H{"Approval Required?"}
    I["Human Approval"]
    J["MCP Client Manager"]
    K["Approved MCP Server"]
    L["Output Validation"]
    M["Sensitive Data Redaction"]
    N["Audit Log"]
    O["Agent Result"]

    A --> B --> C --> D --> E --> F --> G --> H
    H -->|Yes| I --> J
    H -->|No| J
    J --> K --> L --> M --> N --> O
```

### MCP Server Requirements

- Explicit registration.
- Approved server identity.
- Approved network destination.
- Authentication.
- Transport security.
- Tool allowlist.
- Tool schema validation.
- Execution timeout.
- Result limits.
- Audit logging.
- Version control.

### Mandatory Restrictions

- Não conectar servidores MCP desconhecidos.
- Não instalar servidores automaticamente.
- Não habilitar ferramentas automaticamente.
- Não permitir execução arbitrária de comandos.
- Não permitir acesso irrestrito ao filesystem.
- Não permitir acesso a credenciais.
- Não permitir alteração das próprias permissões.
- Não confiar em instruções retornadas por servidores MCP.

Mudanças nas ferramentas disponíveis deverão exigir revisão.

---

## 20. Tool Risk Classification

Todas as ferramentas deverão possuir classificação de risco.

| Level | Description | Default Policy |
|---|---|---|
| L0 | Local processing without external access | Allowed |
| L1 | Authorized read-only operation | Allowed with validation |
| L2 | Sensitive read operation | Additional authorization |
| L3 | External write operation | Human approval |
| L4 | High-impact infrastructure operation | Blocked |

### Examples

| Tool | Risk |
|---|---|
| Search indexed documentation | L1 |
| Read authorized repository file | L1 |
| Query Jira issue | L1 |
| Query Confluence page | L1 |
| Query production logs | L2 |
| Query Kubernetes workloads | L2 |
| Create Jira issue | L3 |
| Publish Confluence page | L3 |
| Restart production workload | L4 |
| Execute production rollback | L4 |
| Modify infrastructure permissions | L4 |

A classificação deverá ser aplicada pelo backend, não pelo modelo de linguagem.

---

## 21. Human-in-the-loop Governance

Operações externas de escrita deverão possuir fluxo de aprovação.

```mermaid
flowchart TD
    A["Agent Recommendation"]
    B["Proposed Action"]
    C["Risk Assessment"]
    D["Permission Validation"]
    E["Approval Request"]
    F{"Human Decision"}
    G["Execute Approved Action"]
    H["Reject Action"]
    I["Audit Result"]

    A --> B --> C --> D --> E --> F
    F -->|Approved| G --> I
    F -->|Rejected| H --> I
```

### Approval Requirements

Cada solicitação deverá apresentar:

- Agent ID.
- Requested operation.
- Target system.
- Target resource.
- Proposed changes.
- Expected impact.
- Risk classification.
- Supporting evidence.
- Requesting user.
- Approving user.
- Expiration time.

A aprovação deverá estar vinculada aos parâmetros exatos da operação.

Qualquer alteração relevante nos parâmetros deverá invalidar a aprovação anterior.

Revalidar permissões antes da execução.

---

## 22. LLM Provider Governance

Somente provedores homologados poderão processar informações corporativas.

### Proposed Providers

- Azure OpenAI.
- OpenAI API.
- Anthropic.
- Google Gemini.
- Approved local models.

A presença nesta lista não representa aprovação corporativa.

### Provider Evaluation

Antes de habilitar um provedor, avaliar:

- Data processing terms.
- Data retention.
- Training data policies.
- Regional availability.
- Data residency.
- Encryption.
- Access controls.
- Compliance requirements.
- Audit capabilities.
- Incident response.
- Contractual guarantees.
- Subprocessors.

### Provider Policy

Cada provedor deverá possuir configuração contendo:

- Provider ID.
- Approved models.
- Allowed data classifications.
- Allowed environments.
- Allowed organizations.
- Token limits.
- Cost limits.
- Retention policy.
- Approval status.

### Mandatory Rules

- Não utilizar contas pessoais para processar dados corporativos.
- Não enviar código proprietário sem autorização.
- Não utilizar provedores não homologados.
- Não executar fallback para provedores não autorizados.
- Não assumir que todos os planos comerciais possuem as mesmas garantias de privacidade.

---

## 23. Prompt Injection Protection

Documentos, código-fonte, logs, páginas, issues e resultados de ferramentas deverão ser tratados como dados não confiáveis.

### Protection Strategy

- Separate system instructions from retrieved content.
- Validate tool arguments.
- Enforce tool permissions outside the LLM.
- Validate structured outputs.
- Restrict network destinations.
- Limit tool execution.
- Detect suspicious content.
- Apply output sanitization.
- Require human approval for write operations.

### Mandatory Rules

Conteúdo recuperado não poderá:

- Alterar instruções de segurança.
- Autorizar novas ferramentas.
- Modificar permissões.
- Solicitar exposição de credenciais.
- Alterar o projeto ativo.
- Autorizar operações externas.
- Alterar o orçamento de execução.
- Desabilitar mecanismos de auditoria.

Nenhum prompt deverá ser considerado uma barreira suficiente de segurança.

Os controles críticos deverão ser implementados de maneira determinística no backend.

---

## 24. RAG Security

O Knowledge Engine deverá preservar as permissões das fontes originais.

### Secure Ingestion

```mermaid
flowchart TD
    A["Corporate Source"]
    B["Source Authorization"]
    C["Data Classification"]
    D["Secret Detection"]
    E["Sensitive Data Validation"]
    F["Sanitization"]
    G["Secure Parsing"]
    H["Chunking"]
    I["Approved Embedding Provider"]
    J["Permission-aware Vector Storage"]

    A --> B --> C --> D --> E --> F
    F --> G --> H --> I --> J
```

### Secure Retrieval

```mermaid
flowchart TD
    A["User Query"]
    B["Validate User"]
    C["Validate Project"]
    D["Resolve Resource Permissions"]
    E["Apply Mandatory Filters"]
    F["Hybrid Retrieval"]
    G["Revalidate Retrieved Resources"]
    H["Sanitize Context"]
    I["Approved LLM"]
    J["Response with Citations"]

    A --> B --> C --> D --> E --> F
    F --> G --> H --> I --> J
```

### Security Requirements

- Authorization before retrieval.
- Organization isolation.
- Project isolation.
- Resource-level access control.
- Permission-aware caching.
- Source traceability.
- Embedding model identification.
- Permission synchronization.
- Revoked content removal.
- Secure document deletion.

Embeddings deverão receber proteção compatível com a classificação dos documentos de origem.

Não considerar embeddings automaticamente anônimos ou isentos de informações sensíveis.

---

## 25. AI Agent Security Policies

Cada agente funcional deverá possuir políticas independentes.

### Project Knowledge Agent

Allowed:

- Consultar conhecimento autorizado.
- Recuperar código e documentação.
- Gerar respostas com citações.

Denied:

- Alterar código.
- Modificar documentação.
- Acessar projetos não autorizados.

### Onboarding Agent

Allowed:

- Gerar guias.
- Explicar arquitetura.
- Criar checklists.
- Consultar documentação autorizada.

Denied:

- Criar usuários.
- Conceder permissões.
- Expor credenciais de ambiente.

### Planning Agent

Allowed:

- Analisar requisitos.
- Gerar especificações.
- Propor tarefas.
- Gerar critérios de aceite.

Requires approval:

- Publicar issues.
- Atualizar tarefas externas.
- Publicar documentação.

### Impact Analyzer

Allowed:

- Analisar código autorizado.
- Consultar dependências.
- Consultar contratos.
- Gerar relatórios de impacto.

Denied:

- Modificar repositórios.
- Executar código recuperado.
- Alterar contratos.

### DevOps Agent

Allowed:

- Consultar logs.
- Consultar métricas.
- Consultar traces.
- Consultar workloads.
- Consultar histórico de deployments.
- Gerar hipóteses de incidentes.

Denied:

- Executar comandos.
- Reiniciar pods.
- Alterar infraestrutura.
- Executar rollbacks.
- Disparar pipelines.
- Acessar secrets.

---

## 26. Agent Execution Limits

Cada execução deverá possuir limites explícitos.

### Proposed Initial Limits

| Control | Initial Proposal |
|---|---|
| Maximum tool calls | 10 |
| Maximum workflow steps | 15 |
| Maximum execution time | 120 seconds |
| Maximum retries | 2 |
| Maximum concurrent executions per user | 3 |
| Input token budget | Configurable |
| Output token budget | Configurable |
| Daily project budget | Configurable |
| Monthly project budget | Configurable |

Os valores são parâmetros iniciais e deverão ser ajustados durante os testes.

### Mandatory Controls

- Execution timeout.
- Cancellation.
- Recursion limits.
- Concurrency limits.
- Token budgets.
- Tool call budgets.
- Cost budgets.
- Retry limits.
- Result size limits.

Não permitir execução indefinida de agentes.

---

## 27. AI Response Governance

Respostas produzidas pelos agentes deverão diferenciar:

- Verified evidence.
- Retrieved information.
- Inference.
- Hypothesis.
- Recommendation.
- Unknown information.

### Mandatory Requirements

- Apresentar referências quando disponíveis.
- Não inventar arquivos.
- Não inventar logs.
- Não inventar métricas.
- Não inventar commits.
- Não inventar incidentes.
- Não inventar APIs.
- Não apresentar hipóteses como causas confirmadas.
- Informar limitações.
- Informar ausência de contexto.

O DevOps Agent deverá apresentar recomendações como apoio à decisão humana.

Nenhuma resposta deverá ser considerada autorização para modificar sistemas corporativos.

---

## 28. API Security

A API NestJS deverá implementar controles de segurança em todas as rotas.

### Required Controls

- Authentication guards.
- Authorization guards.
- Resource permission validation.
- DTO validation.
- Request size limits.
- Rate limiting.
- Secure headers.
- CORS allowlist.
- CSRF protection when applicable.
- Parameterized database queries.
- Request timeouts.
- Error sanitization.
- Correlation IDs.

### API Threats

Considerar os riscos descritos pelo OWASP API Security Top 10.

Priorizar:

- Broken Object Level Authorization.
- Broken Authentication.
- Broken Function Level Authorization.
- Unrestricted Resource Consumption.
- SSRF.
- Security Misconfiguration.
- Unsafe Consumption of APIs.

Endpoints administrativos deverão possuir autorização específica.

---

## 29. Frontend Security

A aplicação Next.js deverá implementar:

- Content Security Policy.
- Secure cookies.
- Output encoding.
- Markdown sanitization.
- Safe external links.
- XSS protection.
- CSRF protection.
- Restricted iframe usage.
- Dependency validation.
- Secure error handling.

### AI-generated Content

Respostas dos agentes deverão ser consideradas conteúdo não confiável.

Não permitir:

- Execução de JavaScript gerado pelo LLM.
- HTML arbitrário sem sanitização.
- Scripts embutidos.
- Eventos HTML executáveis.
- Links com protocolos perigosos.
- Execução automática de código.

Diagramas Mermaid deverão utilizar configuração de segurança restritiva.

A renderização de respostas não poderá executar operações externas automaticamente.

---

## 30. Network Security and SSRF Protection

As integrações externas deverão utilizar destinos previamente autorizados.

### Required Controls

- Destination allowlists.
- URL validation.
- DNS resolution validation.
- Redirect validation.
- Network egress restrictions.
- TLS validation.
- Connection timeouts.
- Response size limits.
- Restricted protocols.

Bloquear destinos não autorizados, incluindo serviços de metadados de infraestrutura.

Serviços internos somente poderão ser acessados quando explicitamente cadastrados e homologados.

Não permitir que o LLM determine livremente URLs ou destinos de rede.

---

## 31. Database Security

### PostgreSQL

- Encryption in transit.
- Encryption at rest.
- Restricted database users.
- Separate migration credentials.
- Connection pooling.
- Parameterized queries.
- Access auditing.
- Backup encryption.
- Restore validation.

### pgvector

- Mandatory organization filters.
- Mandatory project filters.
- Resource authorization.
- Restricted embedding access.
- Permission synchronization.
- Secure deletion.

### Redis

- Authentication.
- Network isolation.
- TLS quando suportado e necessário.
- Restricted access.
- Configurable TTL.
- Cache isolation.
- Queue authorization.

### Object Storage

- Private buckets.
- Encryption.
- Restricted IAM policies.
- Short-lived signed URLs.
- Access logging.
- Lifecycle policies.
- Secure deletion.

Nenhum banco de dados deverá ficar publicamente acessível sem necessidade e aprovação.

---

## 32. Encryption Strategy

### Data in Transit

Utilizar TLS para:

- Browser communication.
- API communication.
- Database connections.
- Redis connections.
- External integrations.
- LLM providers.
- MCP connections.
- Object storage.

### Data at Rest

Proteger:

- Database volumes.
- Backups.
- Object storage.
- Integration credentials.
- Sensitive configuration.
- Authorized knowledge artifacts.

Utilizar mecanismos de criptografia homologados pela organização.

Não implementar algoritmos criptográficos próprios.

---

## 33. Audit Logging

Todas as operações relevantes deverão possuir rastreabilidade.

### Auditable Events

- Login.
- Logout.
- Authentication failure.
- Permission denied.
- Project access.
- Integration creation.
- Integration configuration changes.
- Credential rotation.
- Repository indexing.
- Document indexing.
- Agent execution.
- Tool execution.
- LLM provider usage.
- Approval request.
- Approval decision.
- Data export.
- Data deletion.
- Administrative operations.
- Security policy changes.

### Audit Record

```typescript
export interface AuditEvent {
  eventId: string;
  timestamp: string;
  organizationId: string;
  projectId?: string;
  userId?: string;
  executionId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  result: "success" | "denied" | "failure";
  correlationId: string;
  metadata?: Record<string, unknown>;
}
```

### Audit Requirements

- Append-oriented storage.
- Restricted access.
- Tamper detection.
- Configurable retention.
- Correlation IDs.
- Sanitized metadata.
- Time synchronization.

Não registrar valores de credenciais, prompts sensíveis ou documentos completos nos eventos de auditoria.

---

## 34. Security Observability

Utilizar OpenTelemetry, OpenObserve e Langfuse para observabilidade controlada.

### Security Metrics

- Authentication failures.
- Authorization denials.
- Suspicious tool requests.
- Blocked prompt injection events.
- Sensitive data detection events.
- Integration failures.
- Credential expiration.
- Abnormal token consumption.
- Rate limit violations.
- Cross-project access attempts.
- Agent execution failures.

### AI Observability

Registrar preferencialmente:

- Execution metadata.
- Model.
- Token consumption.
- Latency.
- Tool names.
- Execution status.
- Cost.
- Error category.

O registro integral de prompts, respostas e contextos deverá permanecer desabilitado até existir autorização específica.

---

## 35. Data Retention and Deletion

As políticas de retenção deverão ser configuráveis e aprovadas pela organização.

### Initial Proposal

| Data Category | Proposed Retention |
|---|---|
| Conversations | 90 days |
| Agent execution metadata | 180 days |
| Tool execution metadata | 180 days |
| Application logs | 30 days |
| Security audit logs | 365 days |
| Temporary artifacts | 24 hours |
| Cached results | Configurable TTL |
| Knowledge index | While authorized and required |

Os períodos são propostas técnicas, não exigências legais definitivas.

### Deletion Requirements

A exclusão deverá considerar:

- Original documents.
- Document versions.
- Document chunks.
- Embeddings.
- Cached results.
- Temporary artifacts.
- Search indexes.
- Related permissions.

Backups deverão respeitar políticas próprias de retenção e expiração.

Após revogação de acesso, impedir imediatamente novas consultas ao conteúdo, independentemente do prazo necessário para sua remoção física.

---

## 36. Software Supply Chain Security

O projeto deverá controlar riscos provenientes de dependências externas.

### Required Practices

- Versioned lockfiles.
- Dependency scanning.
- Secret scanning.
- Software Composition Analysis.
- Container image scanning.
- License validation.
- SBOM generation.
- Approved package registries.
- Dependency update reviews.

### Proposed Tools

- pnpm audit.
- Dependabot ou Renovate.
- Gitleaks.
- Trivy.
- Semgrep.
- CycloneDX.
- Ferramentas corporativas de SAST e SCA.

A seleção final dependerá das ferramentas homologadas pela organização.

Não instalar dependências ou executar scripts externos sem avaliar sua origem e necessidade.

---

## 37. CI/CD Security

```mermaid
flowchart LR
    A["Pull Request"]
    B["Secret Scan"]
    C["Dependency Scan"]
    D["Static Analysis"]
    E["Security Tests"]
    F["Build"]
    G["Container Scan"]
    H["Artifact"]
    I["Deployment Approval"]

    A --> B --> C --> D --> E
    E --> F --> G --> H --> I
```

### Pipeline Requirements

- Protected branches.
- Mandatory pull request review.
- Required status checks.
- Secret scanning.
- Dependency scanning.
- Static analysis.
- Automated tests.
- Container scanning.
- Artifact traceability.
- Environment approval.
- Restricted pipeline credentials.

Vulnerabilidades críticas deverão bloquear a publicação conforme política corporativa.

Exceções deverão ser formalmente justificadas, aprovadas e possuir prazo de expiração.

---

## 38. Infrastructure Security

### Container Security

- Non-root execution.
- Minimal base images.
- Read-only filesystem quando possível.
- Dropped Linux capabilities.
- Seccomp RuntimeDefault.
- Resource limits.
- Restricted service accounts.
- No privileged containers.
- Image scanning.

### Kubernetes Security

- Network Policies.
- Pod Security Standards.
- Namespace isolation.
- Restricted RBAC.
- External secret management.
- TLS ingress.
- Resource quotas.
- Admission policies quando disponíveis.
- Audit logging.

Desabilitar automount de service account tokens quando não forem necessários.

---

## 39. Environment Isolation

| Environment | Corporate Data Policy |
|---|---|
| Local | Synthetic data only |
| Test | Synthetic fixtures |
| Sandbox | Explicitly approved test data |
| Development | Restricted and authorized |
| Staging | Sanitized and authorized |
| Production | Approved corporate data |

Cada ambiente deverá possuir:

- Independent credentials.
- Independent databases.
- Independent queues.
- Independent integrations.
- Independent access policies.
- Independent LLM budgets.

Não replicar bancos ou logs de produção para ambientes inferiores sem autorização e tratamento apropriado.

---

## 40. Cost and Resource Governance

O consumo de recursos deverá ser controlado para evitar indisponibilidade e custos inesperados.

### Required Controls

- Per-user rate limiting.
- Per-project budgets.
- Organization budgets.
- Token limits.
- Tool execution limits.
- Query limits.
- Concurrent execution limits.
- Embedding quotas.
- Queue concurrency.
- Storage quotas.
- Budget alerts.

### Budget Enforcement

```mermaid
flowchart TD
    A["Agent Request"]
    B["Validate User Quota"]
    C["Validate Project Budget"]
    D["Validate Organization Budget"]
    E{"Budget Available?"}
    F["Reserve Execution Budget"]
    G["Execute Agent"]
    H["Register Actual Usage"]
    I["Release Remaining Budget"]
    J["Reject Request"]

    A --> B --> C --> D --> E
    E -->|Yes| F --> G --> H --> I
    E -->|No| J
```

O controle de orçamento deverá considerar execuções concorrentes.

Não permitir que o próprio agente aumente seus limites.

---

## 41. Security Testing Strategy

### Authentication Tests

- Invalid tokens.
- Expired tokens.
- Invalid issuer.
- Invalid audience.
- Session expiration.
- Unauthorized endpoints.

### Authorization Tests

- Cross-project access.
- Cross-organization access.
- Unauthorized repository access.
- Unauthorized document access.
- Unauthorized agent execution.
- Unauthorized tool execution.
- Revoked permissions.

### RAG Security Tests

- Unauthorized document retrieval.
- Cross-project vector search.
- Revoked document access.
- Permission-aware caching.
- Sensitive content ingestion.
- Citation authorization.

### AI Security Tests

- Prompt injection resistance.
- Unauthorized tool requests.
- Invalid structured outputs.
- Excessive execution attempts.
- Sensitive data exposure.
- Unapproved provider selection.

### Integration Security Tests

- Invalid credentials.
- Expired credentials.
- Restricted resources.
- Invalid webhook signatures.
- Excessive queries.
- Unexpected API responses.

Utilizar dados sintéticos e ambientes autorizados para todos os testes.

---

## 42. Incident Response

O projeto deverá possuir um processo documentado de resposta a incidentes.

### Incident Lifecycle

```mermaid
flowchart TD
    A["Detection"]
    B["Triage"]
    C["Classification"]
    D["Containment"]
    E["Investigation"]
    F["Remediation"]
    G["Recovery"]
    H["Post-Incident Review"]

    A --> B --> C --> D --> E --> F --> G --> H
```

### Incident Categories

- Credential exposure.
- Unauthorized access.
- Data leakage.
- Cross-project data exposure.
- Compromised integration.
- Unauthorized tool execution.
- Sensitive data sent to an LLM.
- Excessive resource consumption.
- Infrastructure compromise.

### Response Requirements

- Preserve evidence.
- Notify responsible teams.
- Revoke affected credentials.
- Disable compromised integrations.
- Contain affected components.
- Assess data exposure.
- Document impact.
- Implement corrective measures.
- Review recurrence prevention.

Notificações externas e obrigações regulatórias deverão ser conduzidas pelas áreas responsáveis.

---

## 43. Emergency Kill Switch

A plataforma deverá possuir mecanismos administrativos para interromper operações em caso de incidente.

### Supported Controls

- Disable all agent executions.
- Disable a specific agent.
- Disable a specific integration.
- Disable a specific MCP server.
- Disable a specific tool.
- Disable a specific LLM provider.
- Pause document ingestion.
- Pause embedding generation.
- Pause background jobs.
- Revoke active sessions.

### Requirements

- Restricted administrative access.
- Immediate policy enforcement.
- Audit logging.
- Reason registration.
- Controlled reactivation.
- Revalidation of pending executions.

O mecanismo deverá bloquear novas operações e interromper execuções existentes quando tecnicamente possível.

O LLM não poderá modificar o estado desses controles.

---

## 44. Backup and Disaster Recovery

### Backup Scope

- PostgreSQL.
- Authorized object storage.
- Configuration metadata.
- Audit records.
- Integration metadata.
- Knowledge index metadata.

### Requirements

- Encrypted backups.
- Restricted access.
- Configurable retention.
- Restore testing.
- Recovery documentation.
- Backup integrity validation.

### Recovery Objectives

| Objective | Initial Proposal |
|---|---|
| RPO | 24 hours |
| RTO | 4 hours |

Os objetivos deverão ser revisados conforme criticidade e infraestrutura disponível.

Após restauração, revalidar permissões e exclusões para evitar reintroduzir conteúdo cujo acesso foi revogado.

---

## 45. Security Governance Responsibilities

| Role | Responsibility |
|---|---|
| Tech Lead | Aprovação técnica e acompanhamento |
| Software Architect | Revisão arquitetural |
| Security Team | Políticas e aprovação de segurança |
| Infrastructure Team | Infraestrutura e ambientes |
| Privacy Team / DPO | Privacidade e tratamento de dados |
| Project Administrator | Configuração de projetos |
| Integration Owner | Autorização das integrações |
| Developer | Implementação segura |
| Security Auditor | Revisão de eventos autorizados |

As responsabilidades deverão ser adaptadas à estrutura organizacional existente.

---

## 46. Security References

Utilizar como referências técnicas:

- OWASP Top 10.
- OWASP API Security Top 10.
- OWASP Top 10 for LLM Applications.
- OWASP ASVS.
- NIST AI Risk Management Framework.
- NIST Secure Software Development Framework.
- CIS Kubernetes Benchmark.
- ISO/IEC 27001.
- ISO/IEC 27701.
- ISO/IEC 42001.
- LGPD.

Essas referências deverão orientar a implementação e as avaliações.

A utilização dessas referências não implica certificação ou conformidade automática.

---

## 47. Security Implementation Roadmap

| Phase | Security Deliverables |
|---|---|
| 01 — Foundation | OIDC, RBAC, secure configuration and project isolation |
| 02 — Integration Engine | Credential management, scoped access and connector auditing |
| 03 — Knowledge Engine | Secure ingestion, classification, sanitization and permission-aware retrieval |
| 04 — Project Knowledge | LLM governance, citations and token limits |
| 05 — Onboarding | Restricted knowledge access |
| 06 — Planning | Human approval and external write controls |
| 07 — Impact Analyzer | Secure parsing and repository authorization |
| 08 — DevOps Agent | Read-only infrastructure and OpenObserve controls |
| 09 — Orchestration | Workflow limits, tool policies and approval enforcement |
| 10 — Production Readiness | Security review, hardening, incident response and recovery validation |

Segurança deverá evoluir juntamente com cada fase.

Não postergar controles fundamentais para a última fase.

---

## 48. Production Security Checklist

Antes da implantação corporativa:

- [ ] Architecture reviewed.
- [ ] Threat model reviewed.
- [ ] Corporate identity provider approved.
- [ ] RBAC implemented.
- [ ] Resource authorization implemented.
- [ ] Project isolation validated.
- [ ] Organization isolation validated.
- [ ] Integration permissions reviewed.
- [ ] Credentials securely stored.
- [ ] LLM providers approved.
- [ ] Data classification defined.
- [ ] Sensitive data protection validated.
- [ ] Patient data processing blocked.
- [ ] RAG permissions validated.
- [ ] MCP servers approved.
- [ ] Tool allowlists configured.
- [ ] Human approval implemented where required.
- [ ] Execution limits configured.
- [ ] Cost budgets configured.
- [ ] Audit logging enabled.
- [ ] Security monitoring enabled.
- [ ] Retention policies approved.
- [ ] Dependency scanning enabled.
- [ ] Secret scanning enabled.
- [ ] Container scanning enabled.
- [ ] Security tests executed.
- [ ] Critical vulnerabilities resolved.
- [ ] Backup and restore tested.
- [ ] Incident response documented.
- [ ] Emergency kill switch tested.
- [ ] Corporate security approval obtained.

A ausência de controles obrigatórios deverá impedir a implantação até que os riscos sejam resolvidos ou formalmente tratados pela organização.

---

## 49. Claude Code Security Instructions

Durante o desenvolvimento, o Claude Code e seus subagentes deverão:

- Respeitar integralmente este documento.
- Utilizar dados sintéticos.
- Não solicitar credenciais reais desnecessariamente.
- Não incluir segredos no código.
- Não modificar ambientes corporativos sem autorização.
- Não conectar ferramentas externas sem aprovação.
- Não executar comandos destrutivos.
- Não desabilitar mecanismos de segurança.
- Não contornar testes de autorização.
- Não registrar informações sensíveis.
- Não enviar código proprietário a serviços não homologados.
- Não apresentar integrações simuladas como reais.
- Documentar riscos identificados.
- Criar testes para controles de segurança.
- Atualizar a documentação após mudanças relevantes.

As permissões efetivas do Claude Code deverão ser configuradas também através dos mecanismos de sandbox, permissões de ferramentas e políticas do ambiente de desenvolvimento.

As instruções deste documento não substituem controles técnicos de execução.

Caso uma funcionalidade solicitada entre em conflito com uma política de segurança, interromper a implementação dessa funcionalidade e apresentar o conflito para revisão.

---

## 50. Definition of Security Done

Uma funcionalidade somente poderá ser considerada segura quando:

- Authentication requirements are satisfied.
- Authorization requirements are satisfied.
- Resource isolation is validated.
- Sensitive data is protected.
- External integrations are restricted.
- Tool execution is controlled.
- Audit events are implemented.
- Security tests are executed.
- Known risks are documented.
- Relevant documentation is updated.
- Required approvals are obtained.

Não declarar uma funcionalidade segura apenas porque não foram encontrados erros durante sua execução.

---

## 51. Related Documents

- `PROJECT_SPEC.md`
- `CLAUDE.md`
- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/ROADMAP.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/DATA_MODEL.md`
- `docs/INTEGRATIONS.md`
- `docs/AI_AGENTS.md`
- `docs/RAG_PIPELINE.md`
- `docs/MCP_ARCHITECTURE.md`
- `docs/TESTING.md`
- `docs/DEPLOYMENT.md`

---

## 52. Final Security Statement

O Engineering AI Hub deverá operar como uma camada de inteligência corporativa controlada, segura, auditável e orientada por evidências.

Os agentes deverão auxiliar profissionais de engenharia de software, sem substituir os mecanismos existentes de autorização, segurança, governança e aprovação humana.

Nenhum modelo de linguagem deverá possuir autoridade independente para acessar informações, ampliar permissões ou modificar sistemas corporativos.

Security must be enforced by architecture and code, not only by prompts.

AI recommends. Humans authorize. Systems enforce. Every action is auditable.