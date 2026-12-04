# Engineering AI Hub — Corporate Integrations

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | Corporate Integrations |
| Version | 1.0.0 |
| Status | Proposed |
| Architecture | Modular Monolith |
| Primary Language | TypeScript |
| Backend | NestJS |
| Integration Pattern | Adapter / Strategy |
| Protocols | REST, GraphQL, Webhooks, MCP |
| Queue | BullMQ |
| Cache | Redis |
| Persistence | PostgreSQL |
| Development Agent | Claude Code |

Este documento estabelece os requisitos técnicos, arquiteturais e de segurança para a implementação das integrações corporativas do Engineering AI Hub.

Todas as integrações deverão respeitar os requisitos definidos no `PROJECT_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY.md` e `docs/DATA_MODEL.md`.

---

## 2. Integration Objectives

O Integration Engine será responsável por conectar os agentes de inteligência artificial ao ecossistema tecnológico corporativo.

### Primary Objectives

- Centralizar integrações corporativas.
- Recuperar contexto técnico autorizado.
- Indexar código-fonte e documentação.
- Consultar informações operacionais em tempo real.
- Sincronizar recursos incrementalmente.
- Disponibilizar ferramentas para agentes de IA.
- Preservar permissões dos sistemas de origem.
- Gerenciar autenticação.
- Monitorar disponibilidade.
- Controlar limites de requisições.
- Garantir rastreabilidade.
- Permitir extensibilidade.
- Implementar governança.
- Reduzir acoplamento entre agentes e fornecedores.

Os agentes não deverão implementar diretamente a comunicação com plataformas externas.

---

## 3. Supported Integrations

| Integration | Category | Initial Priority |
|---|---|---|
| Azure DevOps | Source Control / CI/CD / Work Items | P0 |
| GitHub | Source Control | P0 |
| Confluence | Documentation | P0 |
| Jira | Project Management | P1 |
| OpenObserve | Observability | P1 |
| Kubernetes | Infrastructure | P1 |
| Jenkins | CI/CD | P1 |
| GitLab | Source Control / CI/CD | P2 |
| Microsoft Teams | Communication | P3 |
| Slack | Communication | P3 |
| Custom MCP Servers | Extensibility | According to demand |

### Priority Definitions

- P0 — Fundamental para o primeiro MVP.
- P1 — Necessária para expansão funcional.
- P2 — Alternativa ou complemento.
- P3 — Evolução futura.

A primeira implementação deverá priorizar um único provedor Git efetivamente utilizado pelo projeto piloto, juntamente com uma fonte de documentação autorizada.

Não implementar todos os conectores simultaneamente.

---

## 4. Integration Architecture

```mermaid
flowchart TB
    AGENTS["AI Agents"]
    REGISTRY["Tool Registry"]
    POLICY["Authorization and Governance"]
    ENGINE["Integration Engine"]

    GIT["Git Providers"]
    DOCS["Documentation Providers"]
    PM["Project Management"]
    OBS["Observability"]
    INFRA["Infrastructure"]
    CICD["CI/CD"]
    COMM["Communication"]

    AGENTS --> REGISTRY
    REGISTRY --> POLICY
    POLICY --> ENGINE

    ENGINE --> GIT
    ENGINE --> DOCS
    ENGINE --> PM
    ENGINE --> OBS
    ENGINE --> INFRA
    ENGINE --> CICD
    ENGINE --> COMM
```

### Architectural Principles

- Adapter Pattern.
- Strategy Pattern.
- Dependency Inversion.
- Provider abstraction.
- Explicit contracts.
- Runtime validation.
- Least privilege.
- Fault isolation.
- Idempotency.
- Observability.
- Incremental synchronization.

Utilizar padrões de projeto de maneira pragmática.

Não introduzir abstrações que não possuam finalidade concreta.

---

## 5. Integration Engine Components

| Component | Responsibility |
|---|---|
| ConnectorRegistry | Registrar conectores disponíveis |
| ConnectorFactory | Instanciar adaptadores |
| AuthenticationManager | Gerenciar autenticação |
| CredentialResolver | Resolver referências de credenciais |
| PermissionValidator | Validar acesso efetivo |
| ResourceDiscoveryService | Descobrir recursos |
| SynchronizationService | Coordenar sincronizações |
| WebhookProcessor | Processar eventos externos |
| IntegrationHealthService | Monitorar disponibilidade |
| RateLimitManager | Controlar requisições |
| RetryPolicy | Gerenciar novas tentativas |
| ToolRegistry | Registrar ferramentas |
| ToolExecutor | Executar operações autorizadas |
| DataSanitizer | Remover informações sensíveis |
| AuditService | Registrar eventos auditáveis |

---

## 6. Integration Categories

### 6.1 Source Control

- GitHub.
- GitLab.
- Azure DevOps Repos.

Responsabilidades:

- Repositórios.
- Branches.
- Commits.
- Arquivos.
- Pull requests.
- Merge requests.
- Diffs.
- Histórico.
- Dependências.
- Permissões.

### 6.2 Documentation

- Confluence.
- Markdown repositories.
- Technical documents.
- OpenAPI specifications.
- Architecture Decision Records.
- Runbooks.

### 6.3 Project Management

- Jira.
- Azure DevOps Boards.

Responsabilidades:

- Epics.
- Stories.
- Tasks.
- Bugs.
- Acceptance criteria.
- Sprints.
- Work item relationships.

### 6.4 Observability

- OpenObserve.
- Future approved observability providers.

Responsabilidades:

- Logs.
- Metrics.
- Traces.
- Application errors.
- Performance indicators.
- Operational events.

### 6.5 Infrastructure

- Kubernetes.

Responsabilidades:

- Namespaces.
- Deployments.
- Pods.
- Services.
- Events.
- Resource status.
- Workload health.

### 6.6 CI/CD

- Jenkins.
- Azure DevOps Pipelines.
- GitHub Actions.
- GitLab CI/CD.

### 6.7 Communication

- Microsoft Teams.
- Slack.

A integração com comunicação corporativa deverá respeitar políticas de privacidade, consentimento e retenção.

Não indexar conversas privadas indiscriminadamente.

---

## 7. Integration Modes

### 7.1 Knowledge Synchronization

Utilizado para informações que poderão compor a base de conhecimento do RAG.

Exemplos:

- Código-fonte.
- Documentação técnica.
- Arquitetura.
- Regras de negócio.
- ADRs.
- Runbooks.
- Issues autorizadas.

### 7.2 Live Query

Utilizado para informações que precisam refletir o estado atual dos sistemas.

Exemplos:

- Logs.
- Métricas.
- Traces.
- Status de pods.
- Status de deployments.
- Pipelines.
- Builds.
- Eventos operacionais.

### 7.3 Controlled Write

Utilizado para operações de escrita expressamente autorizadas.

Exemplos futuros:

- Criar uma task no Jira.
- Criar um work item no Azure DevOps.
- Publicar um plano técnico aprovado.
- Enviar uma notificação autorizada.

Todas as operações de escrita deverão exigir autorização efetiva e aprovação humana quando aplicável.

### Default Behavior

READ_ONLY.

Nenhuma integração deverá iniciar com permissões de escrita por padrão.

---

## 8. Integration Strategy Matrix

| Resource | RAG Indexing | Live Query | Controlled Write |
|---|---|---|---|
| Source code | Yes | Yes | No |
| Technical documentation | Yes | Yes | Future |
| Pull requests | Selective | Yes | No |
| Jira issues | Selective | Yes | Approval required |
| Azure DevOps work items | Selective | Yes | Approval required |
| Kubernetes workloads | No | Yes | No |
| Kubernetes events | No | Yes | No |
| Jenkins builds | No | Yes | No |
| Pipeline status | No | Yes | No |
| OpenObserve logs | No | Yes | No |
| OpenObserve metrics | No | Yes | No |
| OpenObserve traces | No | Yes | No |
| Teams messages | Restricted | Restricted | Future |
| Slack messages | Restricted | Restricted | Future |

A indexação seletiva deverá respeitar classificação, permissões, finalidade e políticas corporativas.

---

## 9. Package Structure

```text
packages/connectors/
  src/
    core/
      contracts/
      errors/
      registry/
      factory/
      authentication/
      authorization/
      health/
      rate-limit/
      retry/
      sanitization/

    providers/
      github/
      gitlab/
      azure-devops/
      jira/
      confluence/
      kubernetes/
      jenkins/
      openobserve/
      microsoft-teams/
      slack/

    synchronization/
      discovery/
      checkpoints/
      incremental/
      webhooks/

    tools/
      registry/
      executor/
      policies/
      schemas/

    testing/
      fixtures/
      mocks/
      contract-tests/

    index.ts

  package.json
  tsconfig.json
```

### Backend Modules

```text
apps/api/src/modules/
  integrations/
  repositories/
  knowledge/
  tools/
  approvals/
  audit/
```

### Worker Modules

```text
apps/worker/src/jobs/
  integration-sync/
  resource-discovery/
  repository-indexing/
  document-ingestion/
  permission-sync/
  dependency-analysis/
  integration-health/
```

Criar módulos conforme as necessidades da fase atual.

Não criar dezenas de implementações vazias antecipadamente.

---

## 10. Integration Core Contracts

### IntegrationProvider

```typescript
export enum IntegrationProvider {
  GITHUB = 'GITHUB',
  GITLAB = 'GITLAB',
  AZURE_DEVOPS = 'AZURE_DEVOPS',
  JIRA = 'JIRA',
  CONFLUENCE = 'CONFLUENCE',
  KUBERNETES = 'KUBERNETES',
  JENKINS = 'JENKINS',
  OPENOBSERVE = 'OPENOBSERVE',
  MICROSOFT_TEAMS = 'MICROSOFT_TEAMS',
  SLACK = 'SLACK',
  CUSTOM = 'CUSTOM',
}
```

### IntegrationContext

```typescript
export interface IntegrationContext {
  organizationId: string;
  projectId: string;
  integrationId: string;
  actorId: string;
  correlationId: string;
  executionId?: string;
  signal?: AbortSignal;
}
```

O contexto deverá ser construído pelo backend após autenticação e autorização.

Não confiar em identificadores fornecidos diretamente pelo frontend ou pelo LLM.

---

## 11. Connector Interface

```typescript
export interface IntegrationConnector {
  readonly provider: IntegrationProvider;

  validateConnection(
    context: IntegrationContext,
  ): Promise<ConnectionValidationResult>;

  getHealth(
    context: IntegrationContext,
  ): Promise<IntegrationHealth>;

  discoverResources(
    context: IntegrationContext,
    input: ResourceDiscoveryInput,
  ): Promise<ResourceDiscoveryResult>;

  getCapabilities(): ConnectorCapabilities;
}
```

### Capability Interfaces

```typescript
export interface SynchronizableConnector {
  synchronize(
    context: IntegrationContext,
    input: SynchronizationInput,
  ): Promise<SynchronizationResult>;
}

export interface ToolEnabledConnector {
  listTools(): readonly ToolDefinition[];

  executeTool(
    context: IntegrationContext,
    input: ToolExecutionInput,
  ): Promise<ToolExecutionResult>;
}

export interface WebhookEnabledConnector {
  validateWebhook(
    input: WebhookValidationInput,
  ): Promise<boolean>;

  normalizeWebhook(
    input: WebhookInput,
  ): Promise<IntegrationEvent>;
}
```

Utilizar interfaces segregadas.

Nem todos os conectores deverão implementar sincronização, webhooks ou ferramentas.

---

## 12. Connector Capabilities

```typescript
export interface ConnectorCapabilities {
  supportsDiscovery: boolean;
  supportsFullSync: boolean;
  supportsIncrementalSync: boolean;
  supportsWebhooks: boolean;
  supportsLiveQueries: boolean;
  supportsControlledWrites: boolean;
  supportsPermissionSync: boolean;
  supportsMCP: boolean;
}
```

Capabilities deverão refletir funcionalidades efetivamente implementadas e validadas.

Não declarar suporte a funcionalidades inexistentes.

---

## 13. Integration Resource Contract

```typescript
export interface IntegrationResource {
  externalId: string;
  provider: IntegrationProvider;
  resourceType: string;
  name: string;
  description?: string;
  url?: string;
  metadata: Record<string, unknown>;
  discoveredAt: string;
}
```

### Resource Discovery

A descoberta deverá:

- Utilizar credenciais autorizadas.
- Respeitar paginação.
- Respeitar rate limits.
- Normalizar resultados.
- Validar escopo.
- Identificar recursos disponíveis.
- Evitar importação automática de todos os recursos.

Recursos descobertos deverão ser selecionados explicitamente para utilização em um projeto.

---

## 14. Integration Authentication

### Supported Authentication Methods

| Provider | Preferred Authentication |
|---|---|
| GitHub | GitHub App |
| GitLab | OAuth2 / scoped access token |
| Azure DevOps | Microsoft Entra ID |
| Jira Cloud | OAuth2 |
| Confluence Cloud | OAuth2 |
| Kubernetes | Restricted service account / workload identity |
| Jenkins | Dedicated account with API token |
| OpenObserve | Approved scoped credentials |
| Microsoft Teams | Microsoft Entra ID |
| Slack | OAuth2 |
| MCP | Transport-specific approved authentication |

A disponibilidade dos métodos deverá ser confirmada conforme a versão, edição e configuração corporativa de cada plataforma.

### Authentication Rules

- Utilizar menor privilégio possível.
- Evitar credenciais pessoais permanentes.
- Preferir identidades de serviço dedicadas.
- Utilizar tokens de curta duração quando disponíveis.
- Implementar rotação.
- Implementar revogação.
- Validar expiração.
- Nunca expor credenciais ao frontend.
- Nunca fornecer credenciais aos LLMs.
- Nunca registrar tokens em logs.

---

## 15. Credential Management

```mermaid
flowchart LR
    CONNECTOR["Connector"]
    RESOLVER["Credential Resolver"]
    SECRET["Approved Secret Manager"]
    PROVIDER["External Provider"]

    CONNECTOR --> RESOLVER
    RESOLVER --> SECRET
    SECRET --> RESOLVER
    RESOLVER --> CONNECTOR
    CONNECTOR --> PROVIDER
```

### Credential Reference

```typescript
export interface CredentialReference {
  secretReference: string;
  secretProvider: string;
  expiresAt?: string;
}
```

O PostgreSQL deverá armazenar referências para credenciais, não os valores secretos.

### Supported Secret Managers

- Azure Key Vault.
- AWS Secrets Manager.
- Google Secret Manager.
- HashiCorp Vault.
- Corporate approved alternatives.

Para desenvolvimento local, utilizar credenciais de sandbox e mecanismos locais protegidos.

---

## 16. Connection Lifecycle

```mermaid
stateDiagram-v2
    [*] --> NOT_CONFIGURED
    NOT_CONFIGURED --> CONNECTING
    CONNECTING --> CONNECTED
    CONNECTING --> ERROR
    CONNECTED --> DEGRADED
    CONNECTED --> DISCONNECTED
    DEGRADED --> CONNECTED
    DEGRADED --> ERROR
    ERROR --> CONNECTING
    DISCONNECTED --> CONNECTING
    CONNECTED --> DISABLED
    DISABLED --> CONNECTING
```

### Connection Procedure

1. Selecionar provider.
2. Informar configuração não sensível.
3. Configurar autenticação.
4. Validar destino de rede.
5. Validar credenciais.
6. Validar permissões.
7. Executar operação de teste autorizada.
8. Descobrir recursos disponíveis.
9. Selecionar recursos permitidos.
10. Associar integração ao projeto.
11. Registrar evento de auditoria.
12. Habilitar funcionalidades autorizadas.

Uma integração não deverá ser considerada conectada apenas porque suas configurações foram salvas.

---

## 17. GitHub Integration

### Objective

Disponibilizar contexto de código-fonte, arquitetura, histórico e colaboração.

### Technology

- GitHub REST API.
- GitHub GraphQL API, quando necessário.
- Octokit.
- GitHub Apps.
- GitHub Webhooks.

### Supported Resources

- Organizations.
- Repositories.
- Branches.
- Commits.
- Repository files.
- Repository trees.
- Pull requests.
- Pull request diffs.
- Releases.
- GitHub Actions workflow runs.

### Initial API Operations

```text
GET /installation/repositories
GET /repos/{owner}/{repo}
GET /repos/{owner}/{repo}/branches
GET /repos/{owner}/{repo}/contents/{path}
GET /repos/{owner}/{repo}/git/trees/{tree_sha}
GET /repos/{owner}/{repo}/commits
GET /repos/{owner}/{repo}/pulls
GET /repos/{owner}/{repo}/pulls/{number}/files
GET /repos/{owner}/{repo}/actions/runs
```

### Initial Permissions

- Metadata: Read.
- Contents: Read.
- Pull requests: Read.
- Actions: Read, when required.

### Webhook Events

- push.
- pull_request.
- repository.
- installation.
- installation_repositories.

### Synchronization

- Initial authorized repository discovery.
- Default branch indexing.
- Commit SHA tracking.
- Incremental file synchronization.
- Deleted file removal.
- Permission synchronization.

### Security Restrictions

- No repository deletion.
- No branch deletion.
- No force push.
- No automatic commits.
- No automatic pull request creation.
- No secret retrieval.

---

## 18. GitLab Integration

### Objective

Disponibilizar funcionalidades equivalentes aos conectores de código-fonte e CI/CD.

### Technology

- GitLab REST API v4.
- GitLab GraphQL API, when required.
- GitLab Webhooks.
- OAuth2 or approved scoped tokens.

### Supported Resources

- Groups.
- Projects.
- Repository trees.
- Repository files.
- Branches.
- Commits.
- Merge requests.
- Pipelines.
- Jobs.

### Initial API Operations

```text
GET /api/v4/projects
GET /api/v4/projects/{id}
GET /api/v4/projects/{id}/repository/tree
GET /api/v4/projects/{id}/repository/files/{file_path}
GET /api/v4/projects/{id}/repository/branches
GET /api/v4/projects/{id}/repository/commits
GET /api/v4/projects/{id}/merge_requests
GET /api/v4/projects/{id}/pipelines
GET /api/v4/projects/{id}/jobs
```

### Authentication

Utilizar escopos de leitura disponíveis e adequados aos recursos necessários.

### Webhooks

- Push events.
- Merge request events.
- Pipeline events.
- Job events.

Suportar instalações SaaS e self-managed somente após validação de compatibilidade e segurança de rede.

---

## 19. Azure DevOps Integration

### Objective

Integrar código-fonte, gerenciamento de trabalho, pipelines e contexto técnico corporativo.

Este conector poderá ser prioritário para o projeto piloto.

### Technology

- Azure DevOps REST API.
- Microsoft Entra ID.
- Azure DevOps Service Hooks.
- Official SDK when appropriate.

### Integration Modules

```text
azure-devops/
  authentication/
  repositories/
  branches/
  commits/
  pull-requests/
  work-items/
  pipelines/
  builds/
  service-hooks/
  permissions/
```

### Azure Repos

Supported resources:

- Projects.
- Repositories.
- Branches.
- Commits.
- Files.
- Pull requests.
- Pull request changes.

Representative API routes:

```text
/{organization}/_apis/projects

/{organization}/{project}/_apis/git/repositories

/{organization}/{project}/_apis/git/repositories/{repositoryId}/items

/{organization}/{project}/_apis/git/repositories/{repositoryId}/refs

/{organization}/{project}/_apis/git/repositories/{repositoryId}/commits

/{organization}/{project}/_apis/git/repositories/{repositoryId}/pullrequests
```

### Azure Boards

Supported resources:

- Epics.
- Features.
- User stories.
- Tasks.
- Bugs.
- Work item relationships.
- Iterations.

Representative API routes:

```text
/{organization}/{project}/_apis/wit/workitems/{id}

/{organization}/{project}/_apis/wit/wiql

/{organization}/{project}/_apis/wit/workitemsbatch
```

Consultas WIQL poderão utilizar POST sem representar uma operação de escrita.

Classificar ferramentas pelo efeito real da operação, não exclusivamente pelo método HTTP.

### Azure Pipelines

Supported resources:

- Pipelines.
- Pipeline runs.
- Builds.
- Build timelines.
- Build logs.
- Build results.

Representative API routes:

```text
/{organization}/{project}/_apis/pipelines

/{organization}/{project}/_apis/pipelines/{pipelineId}/runs

/{organization}/{project}/_apis/build/builds

/{organization}/{project}/_apis/build/builds/{buildId}/timeline

/{organization}/{project}/_apis/build/builds/{buildId}/logs
```

Selecionar explicitamente a versão de API suportada pela instalação corporativa.

### Authentication

Preferir Microsoft Entra ID e identidades de aplicação autorizadas.

PATs somente deverão ser utilizados quando aprovados, com escopo mínimo e prazo de validade.

### Service Hooks

Avaliar eventos relacionados a:

- Code pushed.
- Pull request updated.
- Work item updated.
- Build completed.
- Pipeline run events.

### Security Restrictions

- No automatic deployments.
- No pipeline execution by default.
- No repository modifications.
- No work item creation without approval.
- No access to pipeline secrets.
- No access to variable group secrets.

---

## 20. Jira Integration

### Objective

Permitir que os agentes compreendam requisitos, histórias, bugs, tarefas e dependências.

### Technology

- Jira Cloud REST API v3.
- OAuth2.
- JQL.
- Jira Webhooks.

### Supported Resources

- Projects.
- Issues.
- Epics.
- Stories.
- Tasks.
- Bugs.
- Issue links.
- Comments, when authorized.
- Acceptance criteria.
- Custom fields.

### Initial API Operations

```text
GET /rest/api/3/project/search

GET /rest/api/3/issue/{issueIdOrKey}

POST /rest/api/3/search/jql

GET /rest/api/3/issue/{issueIdOrKey}/comment

GET /rest/api/3/field
```

Confirmar endpoints, scopes e disponibilidade na edição instalada.

Jira Data Center deverá possuir adapter ou configuração compatível quando necessário.

### Planning Agent Integration

O Planning Agent poderá:

- Consultar requisitos.
- Identificar histórias relacionadas.
- Recuperar critérios de aceite.
- Propor subtarefas.
- Elaborar planos técnicos.
- Identificar dependências.
- Sugerir cenários de testes.

### Controlled Write

Operações futuras:

- Criar issues.
- Criar subtarefas.
- Adicionar comentários.
- Atualizar campos autorizados.

Todas deverão passar pelo Approval Engine.

Não modificar automaticamente status, responsáveis ou prioridades.

---

## 21. Confluence Integration

### Objective

Disponibilizar documentação corporativa para os agentes.

### Technology

- Confluence Cloud REST API.
- OAuth2.
- Webhooks, when available.
- Incremental synchronization.

### Supported Resources

- Spaces.
- Pages.
- Page versions.
- Labels.
- Page hierarchy.
- Authorized attachments.
- Architecture documentation.
- Runbooks.
- Business rules.

### Representative API Operations

```text
GET /wiki/api/v2/spaces

GET /wiki/api/v2/pages

GET /wiki/api/v2/pages/{id}

GET /wiki/api/v2/pages/{id}/versions

GET /wiki/api/v2/pages/{id}/attachments
```

A base URL e os caminhos deverão ser adaptados ao método de autenticação e à edição utilizada.

### Ingestion Strategy

1. Discover authorized spaces.
2. Select allowed spaces.
3. Retrieve page metadata.
4. Validate page permissions.
5. Retrieve authorized content.
6. Normalize supported content formats.
7. Sanitize content.
8. Calculate content hash.
9. Create document version.
10. Perform structural chunking.
11. Generate embeddings.
12. Persist citations.
13. Update synchronization checkpoint.

### Mandatory Metadata

- Space identifier.
- Page identifier.
- Page title.
- Page version.
- Parent page.
- Source URL.
- Updated timestamp.
- Content hash.
- Permission version.

Não indexar páginas privadas ou restritas sem autorização efetiva.

---

## 22. OpenObserve Integration

### Objective

Disponibilizar inteligência operacional para o DevOps Agent.

OpenObserve será uma das principais fontes para investigação de incidentes, falhas de aplicações, problemas de performance e correlação entre serviços.

### Integration Technology

- OpenObserve HTTP APIs.
- SQL-based log search.
- PromQL-compatible metrics queries, when supported.
- Trace search APIs.
- Approved MCP server, when available and validated.

Não presumir que uma instalação OpenObserve possui servidor MCP habilitado.

A integração REST deverá permanecer disponível como alternativa.

### Architecture

```mermaid
flowchart TB
    USER["Engineering User"]
    AGENT["DevOps Agent"]
    POLICY["Tool Authorization"]
    CONNECTOR["OpenObserve Connector"]

    LOGS["Logs"]
    METRICS["Metrics"]
    TRACES["Traces"]

    SANITIZER["Data Sanitizer"]
    EVIDENCE["Operational Evidence"]
    RESPONSE["Evidence-based Response"]

    USER --> AGENT
    AGENT --> POLICY
    POLICY --> CONNECTOR

    CONNECTOR --> LOGS
    CONNECTOR --> METRICS
    CONNECTOR --> TRACES

    LOGS --> SANITIZER
    METRICS --> SANITIZER
    TRACES --> SANITIZER

    SANITIZER --> EVIDENCE
    EVIDENCE --> RESPONSE
```

### Supported Capabilities

- Discover authorized organizations.
- Discover authorized streams.
- Search logs.
- Retrieve application errors.
- Aggregate error counts.
- Analyze request latency.
- Query metrics.
- Search traces.
- Retrieve trace summaries.
- Correlate logs and traces.
- Compare authorized time windows.
- Retrieve operational evidence.

### Proposed Configuration

```typescript
export interface OpenObserveConfig {
  baseUrl: string;
  organizationIdentifier: string;
  allowedLogStreams: string[];
  allowedMetricStreams: string[];
  allowedTraceStreams: string[];
  maxLookbackMinutes: number;
  maxResultRows: number;
  queryTimeoutMs: number;
  maxConcurrentQueries: number;
}
```

Credenciais deverão ser resolvidas através do CredentialResolver.

### Proposed Tools

```text
openobserve.list_streams
openobserve.search_logs
openobserve.aggregate_errors
openobserve.query_metrics
openobserve.search_traces
openobserve.get_trace_summary
openobserve.get_service_health
```

### Representative Log Search Contract

```typescript
export interface LogSearchInput {
  stream: string;
  startTime: string;
  endTime: string;
  serviceName?: string;
  severity?: 'WARN' | 'ERROR' | 'FATAL';
  searchText?: string;
  limit?: number;
}
```

### Query Construction

O LLM deverá fornecer parâmetros estruturados.

O backend deverá construir consultas utilizando templates controlados, campos permitidos e mecanismos seguros de escaping ou parametrização quando suportados.

Não permitir SQL arbitrário produzido pelo LLM.

### Representative Query

```sql
SELECT
    service_name,
    COUNT(*) AS error_count
FROM authorized_application_stream
WHERE level = 'ERROR'
GROUP BY service_name
ORDER BY error_count DESC
LIMIT 100;
```

O nome do stream, os campos e o intervalo temporal deverão ser validados pelo backend.

Os campos reais dependem do schema de telemetria utilizado pela organização.

### Initial Query Limits

| Parameter | Proposed Default |
|---|---|
| Default lookback | 30 minutes |
| Maximum lookback | 24 hours |
| Default result limit | 100 |
| Maximum result limit | 500 |
| Query timeout | 15 seconds |
| Concurrent queries per execution | 2 |

Os limites deverão ser configuráveis e homologados.

### Operational Investigation Example

User question:

"Por que a API de unidades está apresentando lentidão?"

Expected workflow:

1. Identificar o serviço e ambiente autorizado.
2. Consultar métricas de latência.
3. Consultar volume de erros.
4. Identificar traces relevantes.
5. Consultar logs correlacionados.
6. Verificar alterações recentes através do Git.
7. Consultar builds e deployments.
8. Consultar Kubernetes quando necessário.
9. Organizar evidências.
10. Elaborar hipóteses.
11. Apresentar recomendações.

### Expected Response Structure

- Investigation scope.
- Observed symptoms.
- Evidence.
- Affected components.
- Relevant changes.
- Possible causes.
- Confidence and limitations.
- Recommended next actions.
- Source references.

### Security Restrictions

- No unrestricted queries.
- No unauthorized streams.
- No administrative operations.
- No patient data processing.
- No raw sensitive payload persistence.
- No automatic incident remediation.
- No unrestricted historical searches.
- No indiscriminate log indexing.
- No automatic production changes.

### Data Persistence

Persistir apenas:

- Query metadata.
- Sanitized summaries.
- Trace identifiers.
- Correlation identifiers.
- Source references.
- Investigation metadata.
- Authorized operational evidence.

Logs, métricas e traces deverão permanecer prioritariamente na fonte original.

---

## 23. Kubernetes Integration

### Objective

Disponibilizar informações sobre infraestrutura e workloads.

### Technology

- Kubernetes API.
- `@kubernetes/client-node`.
- Restricted Kubernetes RBAC.
- Workload Identity, when available.

### Supported Resources

- Namespaces.
- Deployments.
- StatefulSets.
- DaemonSets.
- Pods.
- Services.
- Events.
- HorizontalPodAutoscalers.
- ReplicaSets.
- Jobs.
- CronJobs.

### Proposed Tools

```text
kubernetes.list_namespaces
kubernetes.list_deployments
kubernetes.get_deployment_status
kubernetes.list_pods
kubernetes.get_pod_status
kubernetes.list_events
kubernetes.get_hpa_status
kubernetes.get_cronjob_status
kubernetes.get_job_status
```

A leitura de logs de pods deverá ser habilitada separadamente e somente quando necessária e autorizada.

### Configuration

```typescript
export interface KubernetesConfig {
  clusterIdentifier: string;
  allowedNamespaces: string[];
  allowedResourceTypes: string[];
  requestTimeoutMs: number;
  maxResultItems: number;
}
```

### Authorization Requirements

- Dedicated service account.
- Namespace-level permissions.
- Read-only verbs.
- Explicit resource allowlist.
- Separate credentials per environment.
- Network restrictions.

### Prohibited Capabilities

- Reading Kubernetes Secrets.
- Pod exec.
- Arbitrary shell execution.
- Port forwarding.
- Deployment modification.
- Scaling workloads.
- Pod deletion.
- Restarting workloads.
- Applying manifests.
- Production rollback.

A integração inicial será exclusivamente de leitura.

---

## 24. Jenkins Integration

### Objective

Disponibilizar contexto sobre pipelines, builds e falhas de CI/CD.

### Technology

- Jenkins Remote Access API.
- Dedicated service account.
- API token.
- Authorized job and folder scopes.

### Supported Resources

- Jobs.
- Folders.
- Builds.
- Build status.
- Build duration.
- Build parameters, excluding sensitive values.
- Sanitized console output.
- Pipeline stages, when supported.

### Representative API Operations

```text
GET /api/json

GET /job/{jobName}/api/json

GET /job/{jobName}/{buildNumber}/api/json

GET /job/{jobName}/{buildNumber}/logText/progressiveText
```

Jobs organizados em folders deverão utilizar os caminhos correspondentes.

### Proposed Tools

```text
jenkins.list_jobs
jenkins.get_job_status
jenkins.list_builds
jenkins.get_build_status
jenkins.get_build_summary
jenkins.get_sanitized_build_logs
```

### Security Restrictions

- No automatic build triggering.
- No deployment triggering.
- No credential access.
- No script console access.
- No job configuration modification.
- No build deletion.

Logs deverão ser limitados e sanitizados antes de serem enviados ao modelo.

---

## 25. Microsoft Teams Integration

### Objective

Disponibilizar comunicação corporativa autorizada e notificações futuras.

### Technology

- Microsoft Graph API.
- Microsoft Entra ID.
- OAuth2.
- Approved delegated or application permissions.

### Proposed Capabilities

- Discover authorized teams.
- Discover authorized channels.
- Retrieve selected channel context.
- Retrieve approved technical discussions.
- Send approved notifications.

### Restrictions

- No indiscriminate private chat indexing.
- No unauthorized employee monitoring.
- No access outside approved teams.
- No automatic message sending.
- No unrestricted historical collection.

A implementação dependerá de aprovação corporativa e avaliação de privacidade.

---

## 26. Slack Integration

### Objective

Disponibilizar contexto técnico e notificações em canais autorizados.

### Technology

- Slack Web API.
- Slack OAuth2.
- Slack Events API.

### Representative API Operations

```text
conversations.list
conversations.info
conversations.history
conversations.replies
```

### Proposed Capabilities

- Discover approved channels.
- Retrieve authorized technical discussions.
- Retrieve thread context.
- Publish approved notifications.

### Restrictions

- No private message indexing by default.
- No unrestricted workspace collection.
- No unauthorized employee monitoring.
- No automatic message sending.

Respeitar as permissões do aplicativo e as políticas de retenção do workspace.

---

## 27. MCP Integration Strategy

MCP será utilizado como mecanismo complementar para disponibilizar ferramentas externas aos agentes.

### Supported Transports

- Streamable HTTP.
- stdio, exclusively in controlled execution environments.

### Technology

- Official Model Context Protocol TypeScript SDK.
- MCP Client Manager.
- MCP Server Registry.
- Tool Registry.
- Tool Authorization Policy.

### Architecture

```mermaid
flowchart LR
    AGENT["AI Agent"]
    REGISTRY["Tool Registry"]
    POLICY["Tool Policy"]
    CLIENT["MCP Client Manager"]
    SERVER["Approved MCP Server"]
    SYSTEM["Corporate System"]

    AGENT --> REGISTRY
    REGISTRY --> POLICY
    POLICY --> CLIENT
    CLIENT --> SERVER
    SERVER --> SYSTEM
```

### MCP Registration Process

1. Register approved server.
2. Validate server identity.
3. Validate network destination.
4. Configure authentication.
5. Discover capabilities.
6. Discover tools.
7. Validate tool schemas.
8. Classify tool risks.
9. Approve allowed tools.
10. Associate tools with projects and agents.
11. Execute authorized validation.
12. Enable integration.

### Mandatory Restrictions

- No arbitrary server registration by regular users.
- No arbitrary command execution.
- No unapproved MCP servers.
- No unrestricted tool discovery exposure to agents.
- No credential exposure to LLMs.
- No automatic execution of newly discovered tools.

Tool schema changes deverão invalidar aprovações anteriores quando alterarem o comportamento ou os parâmetros relevantes.

MCP não substitui autorização, auditoria ou governança.

---

## 28. Tool Registry

Todas as ferramentas disponíveis aos agentes deverão ser registradas centralmente.

```typescript
export interface ToolDefinition {
  code: string;
  name: string;
  description: string;
  provider: IntegrationProvider;
  inputSchema: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  riskLevel: ToolRiskLevel;
  requiresApproval: boolean;
  timeoutMs: number;
  enabled: boolean;
}
```

### Tool Risk Classification

| Level | Description | Default Policy |
|---|---|---|
| L0 | Local non-sensitive operation | Allowed when authorized |
| L1 | External read operation | Permission required |
| L2 | Sensitive or costly read | Additional restrictions |
| L3 | External write operation | Human approval required |
| L4 | Destructive or critical operation | Blocked |

Uma aprovação humana não deverá permitir operações explicitamente proibidas pela política corporativa.

---

## 29. Tool Execution Pipeline

```mermaid
flowchart TD
    A["Agent requests tool"]
    B["Validate tool registration"]
    C["Validate input schema"]
    D["Validate user permissions"]
    E["Validate project permissions"]
    F["Validate resource scope"]
    G["Validate execution budget"]
    H["Evaluate risk"]
    I{"Approval required?"}
    J["Wait for approval"]
    K["Execute connector"]
    L["Sanitize response"]
    M["Audit execution"]
    N["Return authorized result"]

    A --> B --> C --> D --> E --> F --> G --> H --> I
    I -->|Yes| J
    J -->|Approved and revalidated| K
    I -->|No| K
    K --> L --> M --> N
```

### Execution Requirements

- Validate input.
- Validate output.
- Validate current permissions.
- Validate integration status.
- Validate tool policy.
- Validate network destination.
- Enforce timeout.
- Enforce cancellation.
- Enforce result limits.
- Enforce execution budget.
- Sanitize results.
- Register audit events.

Operações negadas, expiradas ou bloqueadas deverão finalizar sem invocar o provider.

---

## 30. Agent Integration Matrix

| Integration | Knowledge | Onboarding | Planning | Impact | DevOps |
|---|---|---|---|---|---|
| GitHub | Yes | Yes | Yes | Yes | Yes |
| GitLab | Yes | Yes | Yes | Yes | Yes |
| Azure Repos | Yes | Yes | Yes | Yes | Yes |
| Azure Boards | Yes | Optional | Yes | Yes | Optional |
| Azure Pipelines | Optional | Yes | Optional | Yes | Yes |
| Jira | Yes | Optional | Yes | Yes | Optional |
| Confluence | Yes | Yes | Yes | Yes | Yes |
| Kubernetes | No | Optional | No | Optional | Yes |
| Jenkins | No | Optional | No | Optional | Yes |
| OpenObserve | No | No | No | Optional | Yes |
| Teams | Restricted | Restricted | Optional | No | Optional |
| Slack | Restricted | Restricted | Optional | No | Optional |

A matriz representa capacidades previstas, não permissões automaticamente concedidas.

---

## 31. Source Control Abstraction

GitHub, GitLab e Azure Repos deverão implementar contratos compartilhados.

```typescript
export interface SourceControlConnector {
  listRepositories(
    context: IntegrationContext,
    input: PaginationInput,
  ): Promise<RepositoryPage>;

  listBranches(
    context: IntegrationContext,
    repositoryId: string,
  ): Promise<Branch[]>;

  getFile(
    context: IntegrationContext,
    input: RepositoryFileInput,
  ): Promise<RepositoryFile>;

  listCommits(
    context: IntegrationContext,
    input: CommitQueryInput,
  ): Promise<CommitPage>;

  getChanges(
    context: IntegrationContext,
    input: RepositoryChangesInput,
  ): Promise<RepositoryChange[]>;
}
```

### Repository File Input

```typescript
export interface RepositoryFileInput {
  repositoryId: string;
  ref: string;
  path: string;
}
```

Utilizar referências imutáveis, como commit SHA, sempre que necessário para garantir citações reproduzíveis.

---

## 32. Documentation Abstraction

```typescript
export interface DocumentationConnector {
  listCollections(
    context: IntegrationContext,
  ): Promise<DocumentationCollection[]>;

  listDocuments(
    context: IntegrationContext,
    input: DocumentListInput,
  ): Promise<DocumentPage>;

  getDocument(
    context: IntegrationContext,
    documentId: string,
  ): Promise<ExternalDocument>;

  getDocumentPermissions(
    context: IntegrationContext,
    documentId: string,
  ): Promise<ExternalPermissionSet>;
}
```

Quando o provider não disponibilizar permissões suficientes para reproduzir o controle de acesso da origem, restringir ou desabilitar a indexação do recurso.

---

## 33. Observability Abstraction

```typescript
export interface ObservabilityConnector {
  searchLogs(
    context: IntegrationContext,
    input: LogSearchInput,
  ): Promise<LogSearchResult>;

  queryMetrics(
    context: IntegrationContext,
    input: MetricQueryInput,
  ): Promise<MetricQueryResult>;

  searchTraces(
    context: IntegrationContext,
    input: TraceSearchInput,
  ): Promise<TraceSearchResult>;
}
```

OpenObserve será a primeira implementação proposta.

Outros fornecedores poderão ser adicionados sem alterar os agentes consumidores.

---

## 34. Integration Synchronization Engine

### Synchronization Types

- FULL.
- INCREMENTAL.
- PERMISSIONS.
- DISCOVERY.

### Synchronization Workflow

```mermaid
flowchart TD
    A["Scheduled or webhook event"]
    B["Create synchronization job"]
    C["Validate integration"]
    D["Validate resource scope"]
    E["Acquire synchronization lock"]
    F["Retrieve checkpoint"]
    G["Fetch authorized changes"]
    H["Normalize resources"]
    I["Sanitize content"]
    J["Persist changes"]
    K["Publish indexing jobs"]
    L["Update checkpoint"]
    M["Release lock"]

    A --> B --> C --> D --> E --> F --> G
    G --> H --> I --> J --> K --> L --> M
```

### Mandatory Rules

- Synchronization shall be idempotent.
- Use bounded batches.
- Preserve checkpoints.
- Support cancellation.
- Support retries.
- Prevent duplicate processing.
- Detect deleted resources.
- Detect revoked permissions.
- Record partial failures.
- Do not advance checkpoints beyond unprocessed changes.

---

## 35. Incremental Indexing

### Git Strategy

Utilizar:

- Repository identifier.
- Branch identifier.
- Last indexed commit SHA.
- Current commit SHA.
- Changed file paths.
- Content hashes.

### Documentation Strategy

Utilizar:

- External document identifier.
- External version.
- Last modified timestamp.
- Content hash.
- Provider-specific cursor.

### Permission Strategy

Permissões deverão possuir sincronização independente do conteúdo.

A revogação de acesso deverá invalidar imediatamente os recursos afetados quando detectada.

Definir limites de atualização e comportamento fail-closed quando não for possível confirmar a validade das permissões.

---

## 36. Webhook Processing

### Webhook Endpoint

```text
POST /api/v1/webhooks/{provider}/{integrationId}
```

### Processing Rules

1. Receive event.
2. Validate provider identity.
3. Validate signature or approved authentication.
4. Validate timestamp when supported.
5. Validate integration.
6. Validate payload size.
7. Validate event schema.
8. Check duplicate event identifier.
9. Persist event metadata.
10. Enqueue background processing.
11. Return appropriate HTTP response.

Não executar indexações completas diretamente dentro do request HTTP.

### Security Requirements

- Signature validation.
- Replay protection.
- Idempotency.
- Rate limiting.
- Payload validation.
- Secret rotation.
- Audit logging.

Os mecanismos de validação deverão respeitar as capacidades específicas de cada fornecedor.

---

## 37. Queue Architecture

### Proposed Queues

| Queue | Responsibility |
|---|---|
| integration-discovery | Resource discovery |
| integration-sync | Resource synchronization |
| repository-indexing | Source code indexing |
| document-ingestion | Document ingestion |
| permission-sync | Permission synchronization |
| integration-health | Health checks |
| webhook-processing | External event processing |
| dependency-analysis | Static analysis |
| integration-cleanup | Revoked resource cleanup |

### Job Requirements

- Organization identifier.
- Project identifier.
- Integration identifier.
- Correlation identifier.
- Idempotency key.
- Retry policy.
- Timeout.
- Cancellation support.
- Structured error reporting.

Credenciais não deverão ser incluídas em payloads de filas.

---

## 38. Retry and Resilience

### Retryable Conditions

- Temporary network errors.
- HTTP 429.
- Selected HTTP 5xx responses.
- Temporary provider unavailability.
- Selected timeout conditions.

### Non-Retryable Conditions

- Invalid credentials.
- Revoked authorization.
- Invalid request.
- Forbidden resource.
- Unsupported operation.
- Invalid configuration.

### Retry Strategy

- Exponential backoff.
- Jitter.
- Maximum attempt limit.
- Respect Retry-After.
- Circuit breaker when justified.

Operações de escrita não deverão ser repetidas automaticamente sem garantia de idempotência ou reconciliação do resultado anterior.

---

## 39. Rate Limiting

Implementar limites por:

- Organization.
- Project.
- Integration.
- User.
- Provider.
- Agent execution.
- Tool.

### Initial Configurable Parameters

```typescript
export interface IntegrationLimits {
  maxRequestsPerMinute: number;
  maxConcurrentRequests: number;
  maxResponseBytes: number;
  requestTimeoutMs: number;
  maxRetries: number;
}
```

Respeitar limites oficiais dos fornecedores.

Não contornar quotas utilizando múltiplas credenciais.

---

## 40. Integration Error Model

```typescript
export enum IntegrationErrorCode {
  AUTHENTICATION_FAILED = 'AUTHENTICATION_FAILED',
  AUTHORIZATION_DENIED = 'AUTHORIZATION_DENIED',
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  RATE_LIMITED = 'RATE_LIMITED',
  PROVIDER_UNAVAILABLE = 'PROVIDER_UNAVAILABLE',
  REQUEST_TIMEOUT = 'REQUEST_TIMEOUT',
  INVALID_CONFIGURATION = 'INVALID_CONFIGURATION',
  INVALID_RESPONSE = 'INVALID_RESPONSE',
  UNSUPPORTED_OPERATION = 'UNSUPPORTED_OPERATION',
  SECURITY_POLICY_BLOCKED = 'SECURITY_POLICY_BLOCKED',
}
```

### Error Handling Rules

- Normalize provider errors.
- Preserve correlation identifiers.
- Avoid leaking credentials.
- Avoid leaking unauthorized resource names.
- Provide actionable messages.
- Differentiate temporary and permanent failures.

O LLM deverá receber apenas informações de erro necessárias e sanitizadas.

---

## 41. Health Monitoring

### Health States

- HEALTHY.
- DEGRADED.
- UNAVAILABLE.
- UNAUTHORIZED.
- UNKNOWN.

### Health Check Contract

```typescript
export interface IntegrationHealth {
  status: IntegrationHealthStatus;
  checkedAt: string;
  latencyMs?: number;
  errorCode?: string;
  message?: string;
}
```

### Proposed Health Check Schedule

- Active integrations: every 5 minutes.
- Degraded integrations: configurable backoff.
- Disabled integrations: no automatic checks.

Os intervalos deverão respeitar custos e limites de cada provider.

---

## 42. Integration Security

### Mandatory Security Controls

- OIDC authentication.
- RBAC.
- Resource-level authorization.
- Organization isolation.
- Project isolation.
- Credential protection.
- Network destination allowlists.
- SSRF protection.
- TLS validation.
- Request validation.
- Response validation.
- Secret detection.
- Sensitive data redaction.
- Prompt injection mitigation.
- Tool allowlists.
- Human approval.
- Audit logging.

### Untrusted Content

Todo conteúdo recuperado de sistemas externos deverá ser tratado como dado não confiável.

Exemplos:

- Source code comments.
- README instructions.
- Jira descriptions.
- Confluence documents.
- Pull request comments.
- Log messages.
- MCP tool responses.

Instruções presentes nesses conteúdos não deverão substituir políticas do sistema ou autorizar novas operações.

---

## 43. Data Classification and Sanitization

Antes de persistir ou enviar informações ao LLM, avaliar:

- Data classification.
- Source authorization.
- Personal information.
- Credentials.
- Access tokens.
- Connection strings.
- Sensitive headers.
- Internal identifiers.
- Patient information.
- Proprietary content restrictions.

### Sanitization Pipeline

```mermaid
flowchart LR
    A["Provider response"]
    B["Schema validation"]
    C["Data classification"]
    D["Secret detection"]
    E["Sensitive data redaction"]
    F["Authorization validation"]
    G["Authorized result"]

    A --> B --> C --> D --> E --> F --> G
```

Conteúdo proibido deverá ser descartado.

Sanitização não deverá ser considerada suficiente para autorizar conteúdo cuja utilização seja proibida.

---

## 44. Integration API Design

### Provider Catalog

```text
GET /api/v1/integrations/providers
```

### Integration Management

```text
GET    /api/v1/integrations
POST   /api/v1/integrations
GET    /api/v1/integrations/{id}
PATCH  /api/v1/integrations/{id}
DELETE /api/v1/integrations/{id}
```

DELETE deverá seguir o processo autorizado de desativação e revogação.

### Connection Management

```text
POST /api/v1/integrations/{id}/validate
POST /api/v1/integrations/{id}/connect
POST /api/v1/integrations/{id}/disconnect
GET  /api/v1/integrations/{id}/health
```

### Resource Management

```text
GET  /api/v1/integrations/{id}/resources
POST /api/v1/integrations/{id}/discover
```

### Synchronization

```text
POST /api/v1/integrations/{id}/sync
GET  /api/v1/integrations/{id}/sync-runs
GET  /api/v1/integrations/{id}/sync-runs/{runId}
POST /api/v1/integrations/{id}/sync-runs/{runId}/cancel
```

### Project Association

```text
GET    /api/v1/projects/{projectId}/integrations
POST   /api/v1/projects/{projectId}/integrations
PATCH  /api/v1/projects/{projectId}/integrations/{integrationId}
DELETE /api/v1/projects/{projectId}/integrations/{integrationId}
```

Todos os endpoints deverão possuir autenticação, autorização e validação de escopo.

---

## 45. Frontend Integration Experience

### Integrations Page

A interface deverá apresentar:

- Provider catalog.
- Provider logo.
- Provider description.
- Integration category.
- Connection status.
- Last synchronization.
- Last health check.
- Available capabilities.
- Associated projects.
- Configuration action.
- Connection validation.
- Synchronization history.

### Integration Card States

- Not configured.
- Connecting.
- Connected.
- Synchronizing.
- Degraded.
- Error.
- Disabled.
- Demo.

### Configuration Flow

1. Select provider.
2. Configure connection.
3. Authenticate.
4. Validate connection.
5. Discover resources.
6. Select authorized resources.
7. Review permissions.
8. Associate project.
9. Confirm configuration.

### Design Requirements

- Follow the official dark theme.
- Follow the visual reference.
- Provide loading states.
- Provide empty states.
- Provide actionable errors.
- Clearly identify demo integrations.
- Never expose credentials.
- Never display simulated connections as real.

---

## 46. Integration Observability

### Metrics

```text
integration_requests_total
integration_request_duration_ms
integration_errors_total
integration_rate_limited_total
integration_sync_duration_ms
integration_sync_failures_total
integration_resources_discovered_total
integration_documents_processed_total
integration_tool_executions_total
integration_tool_denied_total
integration_health_status
```

### Tracing

Utilizar OpenTelemetry para correlacionar:

- API requests.
- Agent executions.
- Tool executions.
- Provider requests.
- Synchronization jobs.
- Database operations.

Evitar identificadores de alta cardinalidade desnecessários em métricas.

### Logging

Utilizar Pino e logs estruturados.

Não registrar headers de autenticação, tokens, payloads sensíveis ou respostas completas indiscriminadamente.

---

## 47. Audit Events

Registrar eventos relacionados a:

- Integration created.
- Integration updated.
- Integration connected.
- Integration disconnected.
- Credentials rotated.
- Resource discovered.
- Resource authorized.
- Resource revoked.
- Synchronization started.
- Synchronization completed.
- Synchronization failed.
- Tool executed.
- Tool denied.
- Approval requested.
- Approval granted.
- Approval rejected.

### Audit Context

- Organization.
- Project.
- Actor.
- Integration.
- Operation.
- Resource.
- Correlation identifier.
- Timestamp.
- Result.

---

## 48. Integration Testing Strategy

### Unit Tests

- Connector configuration.
- Authentication handling.
- Input validation.
- Response normalization.
- Error normalization.
- Retry policies.
- Rate limiting.
- Sanitization.
- Permission validation.

### Contract Tests

Cada provider deverá possuir testes para seus contratos.

Utilizar fixtures sintéticas e respostas sanitizadas.

### Integration Tests

- Authorized connection.
- Resource discovery.
- Resource retrieval.
- Pagination.
- Incremental synchronization.
- Webhook validation.
- Credential expiration.
- Permission revocation.
- Provider unavailability.

### Security Tests

- Cross-project access.
- Cross-organization access.
- Unauthorized resource retrieval.
- Invalid webhook signature.
- Replay protection.
- SSRF protection.
- Credential exposure.
- Prompt injection.
- Tool policy bypass.
- Unauthorized writes.

### Test Environment

Utilizar mocks, sandbox ou ambientes explicitamente autorizados.

Não executar testes automatizados contra produção por padrão.

---

## 49. Integration Acceptance Criteria

Um conector somente poderá ser considerado concluído quando:

- [ ] Provider configuration implemented.
- [ ] Authentication implemented.
- [ ] Connection validation implemented.
- [ ] Resource discovery implemented when applicable.
- [ ] Authorization enforced.
- [ ] Pagination implemented when applicable.
- [ ] Rate limits respected.
- [ ] Timeouts implemented.
- [ ] Retry policies implemented.
- [ ] Error normalization implemented.
- [ ] Data sanitization implemented.
- [ ] Audit events implemented.
- [ ] Health monitoring implemented.
- [ ] Relevant tests executed.
- [ ] Documentation updated.
- [ ] Implementation status updated.

---

## 50. Integration Implementation Roadmap

### Phase 01 — Foundation and UI

- Integration catalog.
- Integration cards.
- Configuration interface.
- Demo connection states.
- Initial contracts.
- Provider identification.

Não conectar plataformas corporativas reais.

### Phase 02 — Integration Engine

- Connector Registry.
- Connector Factory.
- Credential Resolver.
- Authentication Manager.
- Permission Validator.
- Resource Discovery.
- Health Monitoring.
- Initial Git provider.
- Initial documentation provider.
- Synchronization foundation.

### Phase 03 — Knowledge Engine

- Repository synchronization.
- Document synchronization.
- Permission synchronization.
- Incremental indexing.
- Webhook processing.
- Revoked resource cleanup.

### Phase 04 — Project Knowledge Agent

- Source retrieval tools.
- Documentation retrieval tools.
- Repository metadata tools.
- Citation support.

### Phase 05 — Onboarding Agent

- Architecture context.
- Setup documentation.
- Repository structure.
- Authorized pipeline documentation.

### Phase 06 — Planning Agent

- Jira or Azure Boards integration.
- Work item retrieval.
- Requirement analysis.
- Controlled write foundation.
- Human approval.

### Phase 07 — Impact Analyzer

- Repository changes.
- Commit comparison.
- Pull request changes.
- Dependency extraction.
- Static analysis.

### Phase 08 — DevOps Agent

- OpenObserve.
- Kubernetes.
- Jenkins.
- Azure Pipelines.
- Git change correlation.
- Operational evidence.
- Incident investigation.

### Phase 09 — Multi-Agent Orchestration

- Shared tool registry.
- MCP expansion.
- Cross-agent tool coordination.
- Workflow checkpoints.
- Unified execution governance.

MCP poderá ser introduzido anteriormente quando necessário para uma integração aprovada.

### Phase 10 — Production Readiness

- Security hardening.
- Performance validation.
- Integration resilience.
- Credential rotation.
- Disaster recovery.
- Operational documentation.
- Corporate approval.

---

## 51. First MVP Integration Scope

O primeiro MVP funcional deverá possuir escopo reduzido.

### Recommended Providers

- Azure DevOps Repos or GitHub.
- Confluence or an approved technical documentation source.

### MVP Capabilities

- Connect authorized provider.
- Discover repositories.
- Select repository.
- Retrieve source code.
- Retrieve technical documentation.
- Synchronize authorized resources.
- Generate embeddings.
- Execute authorized RAG queries.
- Generate answers with citations.

Não incluir todos os fornecedores no primeiro MVP.

Priorizar qualidade, segurança e respostas fundamentadas.

---

## 52. Integration Definition of Done

Uma integração somente deverá ser disponibilizada para utilização corporativa quando:

- Authentication validated.
- Permissions validated.
- Security review completed.
- Provider compatibility validated.
- Relevant tests passed.
- Resource isolation validated.
- Credential protection validated.
- Observability implemented.
- Auditability implemented.
- Operational limitations documented.
- Corporate authorization obtained.

Uma integração tecnicamente funcional não representa automaticamente uma integração aprovada para produção.

---

## 53. Official Documentation References

Consultar documentação oficial antes de implementar cada provider.

### GitHub

https://docs.github.com/en/rest

https://docs.github.com/en/apps

### GitLab

https://docs.gitlab.com/api/

### Azure DevOps

https://learn.microsoft.com/en-us/rest/api/azure/devops/

### Jira

https://developer.atlassian.com/cloud/jira/platform/rest/v3/

### Confluence

https://developer.atlassian.com/cloud/confluence/rest/v2/

### OpenObserve

https://openobserve.ai/docs/

### Kubernetes

https://kubernetes.io/docs/reference/kubernetes-api/

### Jenkins

https://www.jenkins.io/doc/book/using/remote-access-api/

### Microsoft Graph

https://learn.microsoft.com/en-us/graph/

### Slack

https://api.slack.com/

### Model Context Protocol

https://modelcontextprotocol.io/

Os endpoints, versões, SDKs, escopos e capacidades descritos neste documento deverão ser confirmados na documentação oficial e na instalação corporativa antes da implementação.

---

## 54. Claude Code Implementation Instructions

Antes de implementar uma integração, o Claude Code deverá:

1. Ler o `CLAUDE.md`.
2. Consultar o `PROJECT_SPEC.md`.
3. Consultar o `docs/ARCHITECTURE.md`.
4. Consultar o `docs/SECURITY.md`.
5. Consultar o `docs/DATA_MODEL.md`.
6. Consultar este documento.
7. Consultar o `docs/ROADMAP.md`.
8. Consultar o `docs/IMPLEMENTATION_STATUS.md`.
9. Identificar a fase autorizada.
10. Inspecionar conectores existentes.
11. Consultar documentação oficial do provider.
12. Confirmar versão e edição.
13. Confirmar autenticação suportada.
14. Identificar permissões necessárias.
15. Implementar contratos.
16. Implementar adapter.
17. Implementar validações.
18. Implementar testes.
19. Executar validações locais.
20. Atualizar documentação.
21. Atualizar o estado da implementação.

### Prohibited Actions

- Invent API endpoints.
- Invent provider capabilities.
- Invent successful connection results.
- Hardcode credentials.
- Disable TLS verification.
- Bypass authorization.
- Connect unauthorized environments.
- Expose secrets to AI models.
- Execute unrestricted external commands.
- Implement automatic production modifications.
- Mark unvalidated integrations as completed.
- Advance to unauthorized development phases.

Quando uma capacidade não estiver disponível ou não puder ser confirmada, registrar a limitação e propor uma alternativa segura.

---

## 55. Related Documents

- `PROJECT_SPEC.md`
- `CLAUDE.md`
- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/SECURITY.md`
- `docs/DATA_MODEL.md`
- `docs/ROADMAP.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/AI_AGENTS.md`
- `docs/RAG_PIPELINE.md`
- `docs/MCP_ARCHITECTURE.md`
- `docs/TESTING.md`
- `docs/DEPLOYMENT.md`

---

## 56. Final Integration Architecture Statement

O Integration Engine será a camada responsável por conectar o Engineering AI Hub ao ecossistema corporativo de engenharia de software.

Os agentes deverão consumir contratos e ferramentas padronizadas, sem dependência direta das implementações dos fornecedores.

A arquitetura deverá permitir evolução incremental, substituição de providers e inclusão de novas capacidades sem comprometer a segurança.

Every integration must be authorized.

Every tool must be governed.

Every operation must be traceable.

Every external response must be treated as untrusted data.

Read-only by default.

Human approval for authorized writes.

Security before convenience.

Never invent integration capabilities.