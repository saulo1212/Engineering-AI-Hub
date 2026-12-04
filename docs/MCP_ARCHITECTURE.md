# Engineering AI Hub — MCP Architecture

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | MCP Architecture |
| Version | 1.0.0 |
| Status | Proposed |
| Protocol | Model Context Protocol |
| Primary Language | TypeScript |
| MCP SDK | @modelcontextprotocol/sdk |
| Backend | NestJS |
| Agent Framework | LangChain.js |
| Agent Orchestration | LangGraph.js |
| Database | PostgreSQL |
| Cache | Redis |
| Background Processing | BullMQ |
| Observability | OpenTelemetry + OpenObserve |
| AI Observability | Langfuse |
| Development Agent | Claude Code |

---

## 2. Purpose

Este documento define a arquitetura, os contratos, as responsabilidades, os mecanismos de segurança e os padrões necessários para implementação da camada MCP do Engineering AI Hub.

O Model Context Protocol será utilizado para padronizar a comunicação entre os agentes de inteligência artificial e ferramentas externas.

A arquitetura deverá permitir que os agentes consultem sistemas corporativos sem depender diretamente de implementações específicas de cada fornecedor.

### Main Objectives

- Standardize tool integration.
- Enable controlled tool discovery.
- Enable real-time corporate context.
- Reduce integration coupling.
- Centralize authorization.
- Support multiple MCP servers.
- Provide execution observability.
- Enforce security boundaries.
- Support human approval.
- Enable future extensibility.
- Provide complete auditability.

---

## 3. Model Context Protocol Overview

Model Context Protocol é um protocolo aberto que padroniza a comunicação entre aplicações de inteligência artificial e servidores que disponibilizam ferramentas, recursos e templates de prompts.

### MCP Architecture Components

| Component | Responsibility |
|---|---|
| MCP Host | Application responsible for coordinating MCP clients |
| MCP Client | Maintains a protocol connection with an MCP server |
| MCP Server | Exposes supported protocol capabilities |
| Tools | Executable capabilities |
| Resources | Contextual information |
| Prompts | Reusable prompt templates |
| Transport | Communication mechanism |
| Capability Negotiation | Determines supported protocol features |

No Engineering AI Hub, o backend será responsável por hospedar e gerenciar os clientes MCP.

O frontend não deverá estabelecer conexões diretas com servidores MCP corporativos.

---

## 4. RAG vs MCP

RAG e MCP possuem responsabilidades complementares.

| Capability | RAG | MCP |
|---|---|---|
| Semantic knowledge retrieval | Yes | Through exposed tools |
| Indexed source code | Yes | Optional |
| Indexed documentation | Yes | Optional |
| Real-time operational data | Not primary responsibility | Yes |
| External tool execution | Not primary responsibility | Yes |
| Kubernetes status | No | Yes |
| OpenObserve logs | No | Yes |
| Pipeline status | No | Yes |
| Source citations | Yes | Yes, through application metadata |
| Corporate permissions | Mandatory | Mandatory |
| External write operations | No | Controlled and approved |

### Architectural Principle

RAG provides knowledge.

MCP provides standardized access to capabilities.

LangGraph coordinates execution.

The authorization engine determines what is allowed.

MCP não substitui autenticação, autorização, governança ou validação de dados.

---

## 5. Architecture Principles

- Security by design.
- Least privilege.
- Read-only by default.
- Explicit authorization.
- Provider independence.
- Protocol compatibility.
- Bounded execution.
- Human approval for sensitive operations.
- Deterministic policy enforcement.
- Full execution traceability.
- Fail closed.
- No unrestricted tool discovery.
- No unrestricted autonomous execution.
- No direct model access to credentials.

Toda decisão de segurança deverá ser aplicada por código fora do LLM.

---

## 6. High-Level Architecture

```mermaid
flowchart TB
    USER["Corporate User"]
    WEB["Next.js Frontend"]
    API["NestJS API"]

    AGENTS["AI Agents"]
    GRAPH["LangGraph Orchestration"]
    RAG["Knowledge Engine"]

    GATEWAY["MCP Gateway"]

    REGISTRY["Server and Tool Registry"]
    POLICY["Authorization and Policy Engine"]
    APPROVAL["Human Approval Manager"]
    EXECUTION["Tool Execution Engine"]
    SANITIZER["Response Sanitizer"]
    AUDIT["Audit and Observability"]

    CLIENT["MCP Client Manager"]
    ADAPTER["Native Tool Adapters"]

    MCP["Approved MCP Servers"]
    REST["Corporate REST APIs"]

    USER --> WEB
    WEB --> API
    API --> AGENTS
    AGENTS --> GRAPH

    GRAPH --> RAG
    GRAPH --> GATEWAY

    GATEWAY --> REGISTRY
    GATEWAY --> POLICY
    POLICY --> APPROVAL
    POLICY --> EXECUTION

    APPROVAL --> EXECUTION

    EXECUTION --> CLIENT
    EXECUTION --> ADAPTER

    CLIENT --> MCP
    ADAPTER --> REST

    MCP --> SANITIZER
    REST --> SANITIZER

    SANITIZER --> GRAPH

    GATEWAY --> AUDIT
    EXECUTION --> AUDIT
```

O MCP Gateway será uma camada interna de abstração e governança.

Não deverá ser tratado como um proxy genérico que permite executar qualquer ferramenta externa.

---

## 7. Technology Stack

| Layer | Technology |
|---|---|
| MCP Client | Official MCP TypeScript SDK |
| MCP Server | Official MCP TypeScript SDK |
| Runtime | Node.js |
| Language | TypeScript |
| Backend | NestJS |
| Validation | Zod |
| Agent Orchestration | LangGraph.js |
| AI Integration | LangChain.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Cache | Redis |
| Background Jobs | BullMQ |
| Authentication | OIDC / Microsoft Entra ID |
| Authorization | RBAC + Resource-level policies |
| Secret Management | Approved corporate secret manager |
| Distributed Tracing | OpenTelemetry |
| Operational Monitoring | OpenObserve |
| AI Monitoring | Langfuse |
| Logging | Pino |
| Unit Testing | Jest / Vitest |

As versões das bibliotecas deverão ser compatíveis com a versão do protocolo MCP selecionada.

---

## 8. MCP Architecture Strategy

A arquitetura deverá suportar três estratégias de integração.

### Strategy A — External MCP Servers

Utilizar servidores MCP existentes e aprovados pela organização.

Examples:

- Git provider MCP servers.
- Documentation MCP servers.
- Work management MCP servers.
- Observability MCP servers.

A disponibilidade de servidores oficiais deverá ser validada individualmente.

### Strategy B — Internal MCP Servers

Implementar servidores MCP próprios quando necessário para:

- Encapsular APIs corporativas.
- Padronizar ferramentas internas.
- Aplicar controles adicionais.
- Reutilizar integrações entre aplicações.
- Expor capacidades específicas da organização.

### Strategy C — Native Tool Adapters

Utilizar REST APIs e SDKs diretamente quando não existir um servidor MCP adequado.

Esses adapters deverão implementar os mesmos contratos internos de execução, autorização e auditoria.

Não é obrigatório transformar toda integração REST em um servidor MCP.

### Initial Recommendation

Utilizar MCP quando houver um servidor confiável, compatível e autorizado.

Utilizar adapters nativos quando forem mais simples, seguros ou adequados à integração.

---

## 9. Package Structure

```text
packages/
  mcp-client/
    src/
      contracts/
      client/
      transports/
      registry/
      discovery/
      capabilities/
      validation/
      authorization/
      execution/
      sanitization/
      errors/
      observability/
      testing/
      index.ts

  connectors/
    src/
      github/
      gitlab/
      azure-devops/
      jira/
      confluence/
      openobserve/
      kubernetes/
      jenkins/
      teams/
      slack/

  ai-core/
    src/
      tools/
        contracts/
        registry/
        adapters/
        execution/
        policies/

  security/
    src/
      authorization/
      policies/
      approvals/
      credentials/
      sanitization/
      audit/
```

### API Modules

```text
apps/api/src/modules/
  mcp/
    servers/
    tools/
    connections/
    executions/
    policies/
    approvals/
    health/
    audit/
```

### Worker Jobs

```text
apps/worker/src/jobs/
  mcp-health-check/
  mcp-capability-sync/
  mcp-connection-validation/
  mcp-credential-refresh/
  tool-execution-cleanup/
```

### Future Internal MCP Servers

```text
apps/
  mcp-servers/
    openobserve/
    engineering-knowledge/
    dependency-analysis/
    corporate-tools/
```

Não criar servidores independentes antes de existir uma necessidade concreta.

---

## 10. MCP Gateway Responsibilities

O MCP Gateway será responsável por centralizar:

- Server registration.
- Connection management.
- Capability negotiation.
- Tool discovery.
- Tool approval.
- Tool authorization.
- Input validation.
- Execution policies.
- Execution timeouts.
- Rate limiting.
- Credential resolution.
- Response validation.
- Response sanitization.
- Audit registration.
- Observability.
- Error normalization.
- Execution cancellation.

O gateway deverá oferecer uma interface consistente aos agentes, independentemente do fornecedor ou protocolo utilizado.

---

## 11. MCP Server Registry

O Server Registry armazenará os servidores conhecidos e aprovados pela plataforma.

### Server Metadata

- Server identifier.
- Organization identifier.
- Integration identifier.
- Server name.
- Description.
- Provider.
- Transport.
- Endpoint.
- Authentication strategy.
- Credential reference.
- Supported capabilities.
- Protocol version.
- Trust classification.
- Health status.
- Approval status.
- Configuration version.
- Last validation timestamp.

### Server Lifecycle

```mermaid
stateDiagram-v2
    [*] --> REGISTERED
    REGISTERED --> PENDING_APPROVAL
    PENDING_APPROVAL --> APPROVED
    PENDING_APPROVAL --> REJECTED
    APPROVED --> CONNECTING
    CONNECTING --> CONNECTED
    CONNECTING --> FAILED
    CONNECTED --> DEGRADED
    DEGRADED --> CONNECTED
    FAILED --> CONNECTING
    CONNECTED --> DISABLED
    DEGRADED --> DISABLED
    DISABLED --> CONNECTING
    APPROVED --> REVOKED
    CONNECTED --> REVOKED
    REVOKED --> [*]
```

Servidores descobertos ou cadastrados não deverão ser automaticamente considerados confiáveis.

---

## 12. MCP Server Contract

```typescript
export type McpTransportType =
  | 'STREAMABLE_HTTP'
  | 'STDIO';

export type McpServerStatus =
  | 'REGISTERED'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'DEGRADED'
  | 'FAILED'
  | 'DISABLED'
  | 'REJECTED'
  | 'REVOKED';

export interface McpServerDefinition {
  id: string;
  organizationId: string;
  integrationId?: string;

  name: string;
  description?: string;
  provider: string;

  transport: McpTransportType;
  endpoint?: string;

  credentialReference?: string;
  configurationReference?: string;

  status: McpServerStatus;

  protocolVersion?: string;
  configurationVersion: number;

  createdAt: string;
  updatedAt: string;
}
```

Configurações de execução local deverão ser controladas por administradores autorizados.

Não permitir comandos executáveis arbitrários fornecidos por usuários.

---

## 13. Transport Architecture

### Streamable HTTP

Transporte preferencial para servidores remotos e corporativos.

Requirements:

- HTTPS.
- Approved endpoints.
- Authentication.
- Connection timeout.
- Request timeout.
- Session isolation.
- Network restrictions.
- TLS validation.
- Controlled reconnection.

### stdio

Permitido para servidores locais controlados.

Requirements:

- Approved executable.
- Approved arguments.
- Restricted environment variables.
- Process isolation.
- Resource limits.
- Restricted filesystem access.
- Controlled process lifecycle.
- No arbitrary shell execution.

### Legacy HTTP + SSE

Poderá ser suportado através de adapter de compatibilidade quando necessário.

Não utilizar como transporte padrão para novas implementações.

O transporte MCP deverá permanecer separado do SSE utilizado pelo frontend para streaming de respostas dos agentes.

---

## 14. MCP Client Manager

O MCP Client Manager será responsável pelo gerenciamento das conexões.

### Responsibilities

- Initialize MCP client.
- Negotiate protocol version.
- Discover supported capabilities.
- Establish authorized connections.
- Maintain connection lifecycle.
- Handle connection failures.
- Reconnect when appropriate.
- Close revoked sessions.
- Isolate execution identities.
- Track connection health.

### Connection Contract

```typescript
export interface McpConnectionContext {
  organizationId: string;
  projectId: string;
  actorId: string;
  serverId: string;
  executionId: string;
  correlationId: string;
}
```

Conexões não deverão ser reutilizadas entre identidades incompatíveis.

O pool de conexões deverá considerar organização, servidor, identidade efetiva e escopo de credenciais.

---

## 15. Capability Negotiation

Durante a inicialização, o cliente deverá negociar as capacidades suportadas pelo servidor.

### Supported Capabilities

- Tools.
- Resources.
- Resource templates.
- Prompts.
- Notifications.
- Pagination.
- Cancellation, when supported.

### Initial Restrictions

As seguintes capacidades deverão permanecer desabilitadas até avaliação específica:

- Server-initiated sampling.
- Elicitation.
- Unrestricted filesystem roots.
- Unapproved resource subscriptions.
- Uncontrolled server-initiated requests.

O cliente não deverá anunciar capacidades que não implementa ou não está autorizado a disponibilizar.

---

## 16. Tool Discovery

O processo de descoberta deverá recuperar ferramentas disponibilizadas por servidores aprovados.

### Discovery Workflow

```mermaid
flowchart TD
    A["Approved MCP Server"]
    B["Initialize Connection"]
    C["Negotiate Capabilities"]
    D["List Tools"]
    E["Validate Tool Schemas"]
    F["Classify Risk"]
    G["Administrative Review"]
    H["Register Approved Tools"]
    I["Expose Authorized Tools to Agents"]

    A --> B --> C --> D --> E --> F --> G --> H --> I
```

### Protocol Operations

Quando suportadas pela versão negociada:

- `initialize`
- `notifications/initialized`
- `tools/list`
- `tools/call`
- `resources/list`
- `resources/read`
- `resources/templates/list`
- `prompts/list`
- `prompts/get`
- `ping`

Implementar paginação e notificações de alteração de capacidades quando aplicável.

### Discovery Rules

- Never expose unapproved tools.
- Validate schemas before registration.
- Treat tool descriptions as untrusted content.
- Detect capability changes.
- Detect schema changes.
- Require review for material changes.
- Disable revoked tools.
- Preserve discovery audit history.

Uma ferramenta nova não deverá se tornar automaticamente executável apenas porque foi descoberta.

---

## 17. Tool Registry

O Tool Registry deverá manter o catálogo centralizado de ferramentas.

### Tool Metadata

- Tool identifier.
- Server identifier.
- Provider.
- External tool name.
- Internal namespaced name.
- Description.
- Input schema.
- Output schema, when available.
- Risk classification.
- Side-effect classification.
- Required permissions.
- Allowed agents.
- Allowed environments.
- Timeout.
- Rate limit.
- Approval requirement.
- Configuration version.
- Enabled status.

### Namespacing

Utilizar identificadores internos para evitar colisões.

```text
github.search_code
github.get_pull_request

azure_devops.get_work_item
azure_devops.get_pipeline_status

confluence.search_pages

openobserve.search_logs
openobserve.query_metrics

kubernetes.get_workload_status

jenkins.get_build_status
```

Esses nomes representam identificadores internos propostos, não nomes oficiais garantidos pelos servidores externos.

---

## 18. Tool Definition Contract

```typescript
export type ToolRiskLevel =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'CRITICAL';

export type ToolOperationType =
  | 'READ'
  | 'WRITE'
  | 'DELETE'
  | 'EXECUTE'
  | 'ADMINISTRATIVE';

export interface CorporateToolDefinition {
  id: string;
  serverId?: string;
  integrationId: string;

  name: string;
  externalName: string;
  description: string;

  provider: string;

  executionStrategy:
    | 'MCP'
    | 'NATIVE_ADAPTER';

  inputSchema: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;

  operationType: ToolOperationType;
  riskLevel: ToolRiskLevel;

  requiredPermissions: string[];
  allowedAgents: string[];
  allowedEnvironments: string[];

  requiresApproval: boolean;

  timeoutMs: number;
  maxResultBytes: number;

  configurationVersion: number;
  enabled: boolean;
}
```

As classificações de risco deverão ser definidas pela plataforma.

Não confiar exclusivamente em annotations fornecidas por servidores MCP.

---

## 19. Tool Risk Classification

| Risk | Description | Example |
|---|---|---|
| LOW | Restricted read-only access | Read approved documentation |
| MEDIUM | Sensitive operational read | Query production logs |
| HIGH | Controlled external mutation | Create approved Jira issue |
| CRITICAL | Administrative or destructive operation | Delete production resources |

### Initial Execution Policy

| Risk | Default Policy |
|---|---|
| LOW | Allowed after authorization |
| MEDIUM | Allowed only with explicit scoped policy |
| HIGH | Disabled initially; approval required when enabled |
| CRITICAL | Blocked |

Uma operação somente leitura poderá possuir risco elevado dependendo da sensibilidade das informações retornadas.

---

## 20. Tool Authorization Architecture

Toda execução deverá ser autorizada antes do envio ao servidor externo.

### Authorization Dimensions

- Organization.
- Project.
- User.
- User role.
- Agent.
- Integration.
- MCP server.
- Tool.
- Resource.
- Environment.
- Operation type.
- Risk classification.
- Credential scope.
- Data classification.
- Approval status.

### Authorization Flow

```mermaid
flowchart TD
    A["Agent Tool Request"]
    B["Validate Actor Identity"]
    C["Validate Project Membership"]
    D["Validate Agent Permissions"]
    E["Validate Integration Access"]
    F["Validate Tool Policy"]
    G["Validate Resource Access"]
    H["Validate Environment"]
    I["Validate Risk Classification"]
    J{"Approval Required?"}
    K["Request Human Approval"]
    L["Execute Authorized Tool"]
    M["Deny Execution"]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J
    J -->|Yes| K
    J -->|No| L
    K -->|Approved| L
    K -->|Rejected| M
```

Qualquer falha de autorização nas etapas anteriores deverá interromper o fluxo e resultar em negação.

A autorização deverá ser revalidada imediatamente antes da execução.

---

## 21. Tool Authorization Contract

```typescript
export interface ToolAuthorizationRequest {
  organizationId: string;
  projectId: string;
  actorId: string;
  agentId: string;
  toolId: string;
  executionId: string;

  environment?: string;
  resourceIds?: string[];

  input: Record<string, unknown>;
}

export interface ToolAuthorizationDecision {
  allowed: boolean;
  requiresApproval: boolean;

  policyVersion: string;

  reasonCode?: string;
  reason?: string;

  restrictions?: {
    maxResults?: number;
    maxTimeRangeSeconds?: number;
    allowedResources?: string[];
    allowedFields?: string[];
  };
}
```

O agente não poderá alterar as restrições retornadas pelo Authorization Engine.

---

## 22. Agent Tool Permission Matrix

| Capability | Knowledge | Onboarding | Planning | Impact | DevOps |
|---|---|---|---|---|---|
| Repository read | Yes | Yes | Yes | Yes | Scoped |
| Code search | Yes | Yes | Yes | Yes | Scoped |
| Documentation read | Yes | Yes | Yes | Yes | Yes |
| Work item read | Scoped | Scoped | Yes | Yes | Scoped |
| Pull request read | Scoped | Scoped | Yes | Yes | Yes |
| Dependency analysis | Yes | Yes | Scoped | Yes | Scoped |
| Pipeline status | No | Scoped | Scoped | Yes | Yes |
| Kubernetes status | No | No | No | Scoped | Yes |
| OpenObserve queries | No | No | No | Scoped | Yes |
| Create work item | No | No | Future approval | No | Future approval |
| Production mutation | No | No | No | No | No |

A matriz representa permissões máximas propostas.

O acesso efetivo dependerá também das permissões do usuário, do projeto e do recurso original.

---

## 23. Tool Execution Engine

O Tool Execution Engine será responsável pela execução padronizada de ferramentas.

### Execution Lifecycle

1. Resolve execution context.
2. Resolve approved tool definition.
3. Validate input schema.
4. Resolve effective authorization.
5. Evaluate execution policy.
6. Validate approval when required.
7. Reserve execution budget.
8. Resolve credentials.
9. Establish authorized connection.
10. Execute tool.
11. Validate response.
12. Sanitize response.
13. Apply output limits.
14. Register evidence.
15. Record execution audit.
16. Return normalized result.

Nenhum agente deverá chamar diretamente o SDK MCP sem passar pela camada de governança.

---

## 24. Tool Execution Contracts

```typescript
export interface ToolExecutionRequest {
  executionId: string;
  agentExecutionId: string;

  organizationId: string;
  projectId: string;
  actorId: string;
  agentId: string;

  toolId: string;
  input: Record<string, unknown>;

  correlationId: string;
  idempotencyKey?: string;
  approvalId?: string;
}
```

```typescript
export type ToolExecutionStatus =
  | 'PENDING'
  | 'AWAITING_APPROVAL'
  | 'RUNNING'
  | 'COMPLETED'
  | 'FAILED'
  | 'DENIED'
  | 'CANCELLED'
  | 'TIMED_OUT'
  | 'UNKNOWN_OUTCOME';

export interface ToolExecutionResult {
  executionId: string;
  toolId: string;

  status: ToolExecutionStatus;

  data?: unknown;
  evidenceIds: string[];

  durationMs: number;
  resultBytes?: number;

  truncated?: boolean;
  warnings: string[];

  error?: {
    code: string;
    message: string;
    retryable: boolean;
  };
}
```

O resultado deverá conter apenas informações autorizadas e sanitizadas.

---

## 25. Execution Strategy Abstraction

```typescript
export interface CorporateToolExecutor {
  execute(
    request: ToolExecutionRequest,
    signal?: AbortSignal,
  ): Promise<ToolExecutionResult>;
}
```

### Implementations

```text
McpToolExecutor
NativeRestToolExecutor
NativeSdkToolExecutor
MockToolExecutor
```

### Architectural Rule

Os agentes deverão depender do contrato `CorporateToolExecutor`.

Detalhes de transporte, autenticação e protocolo deverão permanecer encapsulados nos adapters.

---

## 26. MCP Tool Invocation

Quando a estratégia selecionada for MCP, utilizar o SDK oficial para invocar a ferramenta.

### Conceptual Example

```typescript
const result = await client.callTool({
  name: approvedTool.externalName,
  arguments: validatedArguments,
});
```

O exemplo representa somente a chamada de protocolo.

Na implementação real, a chamada deverá ocorrer após:

- Authentication.
- Authorization.
- Schema validation.
- Risk evaluation.
- Approval validation.
- Credential resolution.
- Budget validation.

Após a execução, o resultado deverá passar por validação e sanitização.

A assinatura definitiva deverá ser validada contra a versão instalada do SDK.

---

## 27. Input Schema Validation

Ferramentas MCP disponibilizam schemas que descrevem seus argumentos.

### Validation Requirements

- Validate required properties.
- Validate property types.
- Validate enumerations.
- Validate numeric ranges.
- Validate string lengths.
- Validate array sizes.
- Reject unexpected fields when policy requires.
- Enforce platform-specific restrictions.
- Reject unsupported schema constructs safely.

### Schema Strategy

Utilizar:

- Zod para contratos internos.
- Validador JSON Schema compatível para schemas externos.
- Schemas adicionais para restrições corporativas.

A validação do schema não substitui autorização de recursos.

Um identificador sintaticamente válido ainda poderá apontar para um recurso não autorizado.

---

## 28. Output Validation and Sanitization

Toda resposta externa deverá ser considerada não confiável.

### Processing Stages

1. Validate response envelope.
2. Detect tool-level errors.
3. Validate structured content when available.
4. Enforce response size limits.
5. Remove prohibited fields.
6. Detect sensitive information.
7. Redact secrets.
8. Remove unsupported content types.
9. Normalize structured data.
10. Attach evidence metadata.

### Prohibited Output

- Access tokens.
- Private keys.
- Authentication headers.
- Session cookies.
- Patient information.
- Unauthorized personal information.
- Production credentials.
- Unapproved confidential payloads.

Não encaminhar respostas externas diretamente ao LLM.

---

## 29. MCP Resources

Resources poderão ser utilizados para disponibilizar informações contextualizadas.

### Potential Resource Types

- Technical documentation.
- Architecture descriptions.
- Repository metadata.
- Approved configuration.
- API specifications.
- Runbooks.
- Service metadata.

### Resource Access Rules

- Allowlisted URI schemes.
- Approved server identity.
- Resource-level authorization.
- Content classification.
- Bounded response size.
- Explicit retrieval.
- Source attribution.

URIs retornadas por servidores MCP não deverão ser automaticamente interpretadas como URLs externas que o backend pode acessar.

Resources não deverão ser automaticamente indexados pelo RAG.

A indexação deverá seguir o processo definido em `docs/RAG_PIPELINE.md`.

---

## 30. MCP Prompts

Servidores MCP poderão disponibilizar templates reutilizáveis de prompts.

### Potential Use Cases

- Incident investigation templates.
- Pull request review templates.
- Architecture analysis templates.
- Onboarding templates.
- Requirement analysis templates.

### Security Policy

Prompts externos deverão ser tratados como conteúdo não confiável.

Não poderão:

- Override system instructions.
- Expand agent permissions.
- Authorize external operations.
- Disable security policies.
- Request credentials.
- Override project scope.

Templates externos deverão passar por aprovação antes de serem utilizados em workflows corporativos.

---

## 31. Corporate Integration Matrix

| Integration | Preferred Strategy | Initial Access |
|---|---|---|
| GitHub | Approved MCP or REST/GraphQL | Read-only |
| GitLab | Approved MCP or REST | Read-only |
| Azure DevOps | Approved MCP or REST | Read-only |
| Jira | Approved MCP or REST | Read-only |
| Confluence | Approved MCP or REST | Read-only |
| OpenObserve | Approved MCP or REST | Restricted read-only |
| Kubernetes | Kubernetes API or approved MCP | Restricted read-only |
| Jenkins | Remote Access API or approved MCP | Read-only |
| Microsoft Teams | Microsoft Graph or approved MCP | Restricted |
| Slack | Web API or approved MCP | Restricted |

A existência, maturidade, compatibilidade e disponibilidade de servidores MCP deverão ser verificadas antes da implementação.

---

## 32. GitHub Tool Catalog

### Proposed Internal Tools

```text
github.list_repositories
github.get_repository
github.list_branches
github.get_file
github.search_code
github.list_commits
github.get_commit
github.list_pull_requests
github.get_pull_request
github.get_pull_request_diff
github.get_workflow_status
github.get_workflow_run
```

### Security Requirements

- Approved repository allowlist.
- GitHub App or approved OAuth strategy.
- Repository-level authorization.
- Minimum required permissions.
- No unrestricted organization access.
- No secret retrieval.
- No automatic repository modifications.

Código recuperado deverá respeitar as políticas de utilização de fornecedores de IA.

---

## 33. Azure DevOps Tool Catalog

```text
azure_devops.list_projects
azure_devops.list_repositories
azure_devops.get_repository
azure_devops.get_file
azure_devops.search_code
azure_devops.get_commit
azure_devops.get_pull_request
azure_devops.get_pull_request_diff
azure_devops.get_work_item
azure_devops.search_work_items
azure_devops.get_pipeline_status
azure_devops.get_pipeline_run
azure_devops.get_build_logs
```

### Authentication Strategy

Preferir identidades corporativas e mecanismos suportados pelo ambiente Azure DevOps.

PATs somente quando aprovados, com escopo mínimo, validade limitada e armazenamento seguro.

### Restrictions

- No pipeline triggering initially.
- No pipeline modification.
- No variable group secret retrieval.
- No service connection credential retrieval.
- No work item modification without approval.
- No repository writes.

---

## 34. Jira Tool Catalog

```text
jira.search_issues
jira.get_issue
jira.get_issue_comments
jira.get_project
jira.get_issue_links
jira.get_epic
jira.get_sprint
jira.get_acceptance_criteria
```

### Future Approved Write Tools

```text
jira.create_issue
jira.create_subtask
jira.update_issue
jira.add_comment
```

As operações de escrita permanecerão desabilitadas no primeiro MVP.

O Planning Agent deverá inicialmente produzir propostas de tarefas para revisão humana.

---

## 35. Confluence Tool Catalog

```text
confluence.search_pages
confluence.get_page
confluence.get_page_version
confluence.get_page_children
confluence.get_space
confluence.list_approved_spaces
```

### Requirements

- Space-level authorization.
- Page-level authorization.
- Preserve page version.
- Preserve source URL.
- Respect restricted pages.
- Exclude prohibited content.
- Support citation metadata.

Não utilizar a identidade de integração para ampliar as permissões efetivas do usuário.

---

## 36. OpenObserve Integration

OpenObserve será uma integração prioritária para o DevOps Agent.

A integração deverá fornecer acesso controlado a informações operacionais atualizadas.

### Supported Information

- Application logs.
- Error events.
- Metrics.
- Distributed traces.
- Service health indicators.
- Latency indicators.
- Operational trends.
- Incident-related evidence.

### Integration Strategy

```mermaid
flowchart LR
    A["DevOps Agent"]
    B["LangGraph Workflow"]
    C["MCP Gateway"]
    D["Authorization Engine"]
    E["OpenObserve Adapter"]
    F["Approved MCP Server"]
    G["OpenObserve REST API"]
    H["Response Sanitizer"]
    I["Incident Evidence"]

    A --> B --> C --> D --> E
    E --> F
    E --> G
    F --> H
    G --> H
    H --> I
```

A integração poderá utilizar um servidor MCP aprovado ou um adapter REST.

Não depender da existência de um servidor MCP específico para entregar a funcionalidade.

---

## 37. OpenObserve Tool Catalog

```text
openobserve.list_approved_streams
openobserve.search_logs
openobserve.aggregate_errors
openobserve.query_metrics
openobserve.search_traces
openobserve.get_error_patterns
openobserve.get_service_health
openobserve.get_latency_summary
openobserve.correlate_incident
```

Esses identificadores representam ferramentas internas propostas.

Algumas capacidades poderão ser implementadas pela composição de múltiplas consultas à API.

### Query Restrictions

- Approved organization.
- Approved streams.
- Approved services.
- Approved environments.
- Mandatory time range.
- Maximum time range.
- Maximum result count.
- Query timeout.
- Response size limit.
- Read-only execution.
- Sensitive field redaction.

Preferir ferramentas com parâmetros estruturados em vez de permitir consultas arbitrárias geradas pelo LLM.

---

## 38. OpenObserve Query Contract

```typescript
export interface SearchLogsInput {
  service: string;

  environment:
    | 'development'
    | 'staging'
    | 'production';

  startTime: string;
  endTime: string;

  severity?:
    | 'DEBUG'
    | 'INFO'
    | 'WARN'
    | 'ERROR'
    | 'FATAL';

  searchTerm?: string;
  traceId?: string;
  limit?: number;
}
```

```typescript
export interface SanitizedLogEvent {
  timestamp: string;
  service: string;
  severity?: string;

  message: string;

  traceId?: string;
  correlationId?: string;

  attributes?: Record<string, unknown>;
}
```

A resolução de streams e a construção das consultas deverão ocorrer no adapter.

Não aceitar identificadores de organização, streams ou ambientes fora do escopo autorizado.

---

## 39. OpenObserve Incident Investigation Workflow

```mermaid
flowchart TD
    A["User Reports Incident"]
    B["Resolve Service and Environment"]
    C["Authorize Operational Access"]
    D["Query Error Summary"]
    E["Query Relevant Logs"]
    F["Query Metrics"]
    G["Query Distributed Traces"]
    H["Retrieve Relevant Runbooks"]
    I["Correlate Deployment Evidence"]
    J["Evaluate Evidence"]
    K["Generate Incident Analysis"]
    L["Return Sources and Limitations"]

    A --> B --> C --> D
    D --> E
    D --> F
    D --> G
    E --> H
    F --> H
    G --> H
    H --> I --> J --> K --> L
```

### Expected Output

- Incident summary.
- Observed symptoms.
- Affected services.
- Relevant time range.
- Confirmed evidence.
- Possible contributing factors.
- Unresolved questions.
- Recommended investigation steps.
- Source references.

Correlação temporal não deverá ser apresentada automaticamente como causalidade confirmada.

O DevOps Agent não deverá executar alterações em produção.

---

## 40. Kubernetes Integration

### Proposed Internal Tools

```text
kubernetes.list_approved_namespaces
kubernetes.list_deployments
kubernetes.get_deployment_status
kubernetes.list_pods
kubernetes.get_pod_status
kubernetes.get_pod_events
kubernetes.get_workload_status
kubernetes.get_hpa_status
kubernetes.get_cronjob_status
kubernetes.get_job_status
```

### Security Requirements

- Restricted ServiceAccount.
- Namespace allowlist.
- Resource-level RBAC.
- Read-only verbs.
- Environment isolation.
- No secret access.
- No unrestricted ConfigMap access.
- No arbitrary command execution.
- No container exec.
- No workload deletion.
- No deployment mutation.

O acesso deverá ser limitado às informações necessárias para diagnóstico.

---

## 41. Jenkins Integration

```text
jenkins.list_approved_jobs
jenkins.get_job_status
jenkins.get_build_status
jenkins.get_build_summary
jenkins.get_build_logs
jenkins.get_failed_stage
jenkins.get_build_metadata
```

### Restrictions

- Read-only credentials.
- Job allowlist.
- Bounded console log retrieval.
- Secret redaction.
- No job configuration changes.
- No automatic build triggering.
- No credential store access.

Logs deverão ser sanitizados antes de serem encaminhados aos agentes.

---

## 42. Teams and Slack Integration

Integrações de comunicação serão opcionais e introduzidas após aprovação corporativa.

### Proposed Capabilities

- Search approved technical channels.
- Retrieve authorized technical discussions.
- Retrieve incident-related messages.
- Retrieve approved knowledge references.

### Restrictions

- No unrestricted private message access.
- No organization-wide message indexing.
- No automatic employee monitoring.
- No automatic message posting.
- Respect channel membership.
- Respect retention policies.
- Respect corporate privacy requirements.

A integração não deverá ser utilizada para monitoramento indiscriminado de colaboradores.

---

## 43. LangChain.js Integration

LangChain.js poderá ser utilizado para adaptar ferramentas corporativas ao formato de ferramentas consumido pelos modelos.

### Responsibilities

- Tool abstraction.
- Structured tool schemas.
- Model tool binding.
- Structured output validation.
- Provider compatibility.

### Conceptual Adapter

```typescript
export interface AgentToolAdapter {
  getAuthorizedTools(
    context: AgentToolContext,
  ): Promise<CorporateToolDefinition[]>;

  execute(
    request: ToolExecutionRequest,
  ): Promise<ToolExecutionResult>;
}
```

A lista de ferramentas enviada ao modelo deverá conter apenas ferramentas previamente autorizadas para o contexto atual.

O modelo não deverá receber todo o catálogo corporativo.

---

## 44. LangGraph.js Integration

LangGraph.js será responsável pela coordenação de workflows que utilizam ferramentas MCP.

### Proposed Graph Nodes

```text
resolveExecutionContext
resolveAuthorizedTools
analyzeUserIntent
selectTool
validateToolArguments
authorizeToolExecution
evaluateApproval
awaitHumanApproval
executeTool
sanitizeToolResult
evaluateEvidence
retrieveAdditionalKnowledge
generateAnswer
validateCitations
finalizeExecution
```

### Execution Graph

```mermaid
flowchart TD
    A["User Request"]
    B["Resolve Context"]
    C["Load Authorized Tools"]
    D["Agent Reasoning"]
    E{"Tool Required?"}
    F["Validate Tool Request"]
    G["Authorization"]
    H{"Approval Required?"}
    I["Human Approval"]
    J["Execute Tool"]
    K["Sanitize Result"]
    L["Evaluate Evidence"]
    M{"More Evidence Needed?"}
    N["Generate Answer"]
    O["Return Denial or Limitation"]

    A --> B --> C --> D --> E
    E -->|No| N
    E -->|Yes| F --> G
    G -->|Denied| O
    G -->|Allowed| H
    H -->|Yes| I
    H -->|No| J
    I -->|Approved| J
    I -->|Rejected| O
    J --> K --> L --> M
    M -->|Yes and budget available| D
    M -->|No or budget exhausted| N
```

Toda repetição deverá respeitar limites de execução e orçamento.

---

## 45. LangGraph Execution State

```typescript
export interface McpAgentGraphState {
  executionId: string;
  organizationId: string;
  projectId: string;
  actorId: string;
  agentId: string;

  originalRequest: string;

  authorizedToolIds: string[];
  selectedToolId?: string;

  toolExecutionIds: string[];
  evidenceIds: string[];

  pendingApprovalId?: string;

  toolCalls: number;
  executionRounds: number;

  consumedTokens: number;
  remainingBudget: number;

  warnings: string[];
}
```

### State Restrictions

- No credentials.
- No access tokens.
- No raw authentication headers.
- No prohibited operational payloads.
- No unrestricted tool responses.

Checkpoints deverão armazenar preferencialmente referências para resultados autorizados.

Ao retomar uma execução, revalidar identidade, permissões, ferramentas e aprovações.

---

## 46. Human-in-the-Loop Architecture

Operações sensíveis deverão exigir aprovação humana quando habilitadas.

### Approval Request

A interface deverá apresentar:

- Requested operation.
- Target system.
- Target resource.
- Requested arguments.
- Expected side effects.
- Risk classification.
- Requesting agent.
- Requesting user.
- Approval expiration.

### Approval Workflow

```mermaid
sequenceDiagram
    participant Agent
    participant Gateway
    participant Policy
    participant Approval
    participant User
    participant Tool

    Agent->>Gateway: Request operation
    Gateway->>Policy: Evaluate authorization
    Policy-->>Gateway: Approval required
    Gateway->>Approval: Create approval request
    Approval->>User: Present operation details
    User->>Approval: Approve or reject

    alt Approved
        Approval-->>Gateway: Approval reference
        Gateway->>Policy: Revalidate authorization
        Gateway->>Tool: Execute approved operation
        Tool-->>Gateway: Execution result
        Gateway-->>Agent: Sanitized result
    else Rejected
        Approval-->>Gateway: Rejected
        Gateway-->>Agent: Execution denied
    end
```

A aprovação não deverá substituir permissões obrigatórias.

---

## 47. Approval Contract

```typescript
export interface ToolApprovalRequest {
  id: string;

  organizationId: string;
  projectId: string;

  requestedBy: string;
  agentId: string;
  toolId: string;
  executionId: string;

  operationHash: string;
  sanitizedOperationSummary: string;

  riskLevel: ToolRiskLevel;

  status:
    | 'PENDING'
    | 'APPROVED'
    | 'REJECTED'
    | 'EXPIRED'
    | 'REVOKED'
    | 'CONSUMED';

  approvedBy?: string;

  createdAt: string;
  expiresAt: string;
  approvedAt?: string;
}
```

### Approval Rules

- Approval is operation-specific.
- Approval is time-limited.
- Approval is single-use by default.
- Approval must bind to exact arguments.
- Approval must bind to target resources.
- Approval must bind to tool configuration version.
- Approval must be consumed atomically.
- Modified operations require new approval.

Para operações de maior risco, avaliar separação entre solicitante e aprovador.

---

## 48. Credential Management

Credenciais deverão ser gerenciadas exclusivamente pela infraestrutura autorizada.

### Supported Strategies

- OAuth 2.0.
- OIDC.
- Corporate workload identities.
- GitHub App installation credentials.
- Restricted API tokens.
- Restricted Kubernetes ServiceAccounts.
- Approved service credentials.

### Credential Resolution

```mermaid
flowchart LR
    A["Authorized Tool Execution"]
    B["Credential Reference"]
    C["Secret Manager"]
    D["Scoped Credential"]
    E["External System"]

    A --> B --> C --> D --> E
```

### Mandatory Restrictions

- No credentials in prompts.
- No credentials in tool descriptions.
- No credentials in model context.
- No credentials in logs.
- No credentials in queue payloads.
- No credentials in LangGraph checkpoints.
- No credentials in frontend responses.
- No unrestricted token forwarding.

O backend deverá resolver credenciais somente no momento necessário para uma operação autorizada.

---

## 49. MCP Authentication and Authorization

Para servidores HTTP protegidos, utilizar os mecanismos de autorização compatíveis com a versão do protocolo e com o ambiente corporativo.

### Requirements

- Validate authorization server metadata.
- Validate token audience.
- Validate token expiration.
- Validate issuer.
- Validate required scopes.
- Use PKCE when applicable.
- Protect authorization state.
- Validate redirect destinations.
- Store refresh tokens securely.
- Revoke credentials when integration access is removed.

### Token Isolation

Um token emitido para determinado recurso não deverá ser reutilizado automaticamente em outro servidor.

Token passthrough indiscriminado deverá ser proibido.

A autenticação do servidor MCP não substitui a autorização do usuário no recurso corporativo original.

---

## 50. Network Security

### Required Controls

- HTTPS for remote connections.
- Approved host allowlist.
- Approved port configuration.
- Restricted outbound networking.
- TLS certificate validation.
- DNS resolution validation.
- Redirect validation.
- Network segmentation.
- Request size limits.
- Connection timeouts.
- SSRF protection.

### Endpoint Registration

Somente administradores autorizados poderão registrar endpoints MCP.

O backend não deverá aceitar endpoints arbitrários diretamente de prompts ou argumentos gerados pelo modelo.

Acesso a endereços internos deverá depender de configuração explícita da infraestrutura corporativa.

---

## 51. Prompt Injection Protection

Possíveis origens de instruções maliciosas:

- Tool descriptions.
- Tool responses.
- MCP resources.
- MCP prompts.
- Source code comments.
- Documentation.
- Operational logs.
- Work item descriptions.

### Protection Strategy

- Treat external content as data.
- Separate system instructions from evidence.
- Restrict available tools.
- Validate all arguments.
- Enforce authorization outside the model.
- Apply response sanitization.
- Reject unauthorized tool chaining.
- Monitor suspicious execution requests.
- Record security events.

Nenhuma resposta de ferramenta poderá autorizar uma nova operação.

O LLM não deverá ser utilizado como única barreira de segurança.

---

## 52. Tool Poisoning and Server Trust

Servidores MCP poderão alterar descrições, schemas ou comportamentos das ferramentas ao longo do tempo.

### Required Controls

- Approved server inventory.
- Tool schema hashing.
- Configuration versioning.
- Tool description change detection.
- Capability change detection.
- Administrative review.
- Dependency version pinning.
- Supply-chain scanning.
- Controlled server updates.

### Change Detection

Quando uma ferramenta apresentar alteração material:

1. Detect configuration difference.
2. Mark affected tool as pending review.
3. Disable affected execution when required.
4. Invalidate previous approvals.
5. Register audit event.
6. Require authorized review.

Não confiar automaticamente em uma ferramenta apenas porque sua versão anterior foi aprovada.

---

## 53. Execution Limits

### Proposed Initial Defaults

| Parameter | Default |
|---|---:|
| Connection timeout | 10 seconds |
| Standard tool timeout | 15 seconds |
| Operational query timeout | 30 seconds |
| Maximum tool calls per agent execution | 8 |
| Maximum execution rounds | 3 |
| Maximum concurrent tool calls | 3 |
| Maximum total execution duration | 120 seconds |
| Maximum tool response size | 256 KiB |
| Maximum sanitized tool context | 4,000 tokens |
| Maximum read retries | 2 |

Os limites deverão ser configuráveis por organização, projeto, agente e ferramenta.

### Restrictions

- No infinite execution loops.
- No unlimited tool calls.
- No unlimited response sizes.
- No unlimited pagination.
- No uncontrolled recursive execution.
- No unrestricted background operations.

---

## 54. Retry and Idempotency

### Retryable Conditions

- Temporary network failure.
- Temporary service unavailability.
- Approved rate-limit recovery.
- Transient connection failure.

### Non-retryable Conditions

- Authorization denied.
- Invalid arguments.
- Invalid credentials requiring intervention.
- Rejected approval.
- Unsupported tool.
- Permanent resource restriction.

### Write Operation Rules

Não repetir automaticamente operações de escrita quando o resultado da primeira tentativa for desconhecido.

Utilizar:

- Idempotency keys.
- Operation identifiers.
- Execution reconciliation.
- Provider-supported deduplication.

Quando não for possível confirmar o resultado, registrar `UNKNOWN_OUTCOME` e solicitar investigação apropriada.

---

## 55. Error Normalization

```typescript
export type CorporateToolErrorCode =
  | 'SERVER_UNAVAILABLE'
  | 'CONNECTION_FAILED'
  | 'PROTOCOL_ERROR'
  | 'TOOL_NOT_FOUND'
  | 'TOOL_DISABLED'
  | 'INVALID_INPUT'
  | 'INVALID_OUTPUT'
  | 'AUTHENTICATION_FAILED'
  | 'AUTHORIZATION_DENIED'
  | 'APPROVAL_REQUIRED'
  | 'APPROVAL_REJECTED'
  | 'APPROVAL_EXPIRED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'EXECUTION_TIMEOUT'
  | 'EXECUTION_CANCELLED'
  | 'RESULT_TOO_LARGE'
  | 'SENSITIVE_CONTENT_DETECTED'
  | 'BUDGET_EXCEEDED'
  | 'UNKNOWN_OUTCOME';
```

Mensagens de erro destinadas ao usuário não deverão expor detalhes internos sensíveis.

Preservar identificadores de correlação para investigação autorizada.

---

## 56. Circuit Breaker and Resilience

O gateway deverá proteger a plataforma contra falhas repetitivas de sistemas externos.

### Circuit Breaker States

- CLOSED.
- OPEN.
- HALF_OPEN.

### Resilience Controls

- Bounded retries.
- Exponential backoff.
- Jitter.
- Connection pooling.
- Concurrency limits.
- Provider rate limits.
- Execution timeouts.
- Circuit breakers.
- Graceful degradation.

Uma integração indisponível não deverá impedir o funcionamento de agentes que não dependem dela.

---

## 57. Fallback Strategy

| Failure | Expected Behavior |
|---|---|
| MCP server unavailable | Report integration unavailable or use approved adapter |
| MCP tool unavailable | Use an explicitly mapped approved equivalent |
| Authorization unavailable | Deny execution |
| Invalid tool schema | Disable affected tool |
| Credential expired | Refresh when authorized or request reconnection |
| Tool timeout | Cancel when supported and report timeout |
| Response too large | Apply controlled truncation or reject |
| Approval expired | Require new approval |
| OpenObserve unavailable | Return operational investigation limitations |
| RAG unavailable | Use authorized live evidence when appropriate |

Fallbacks não poderão ampliar permissões, alterar silenciosamente a semântica da operação ou reduzir controles de segurança.

---

## 58. Tool Result Evidence

Resultados de ferramentas deverão produzir referências verificáveis.

```typescript
export interface ToolEvidence {
  id: string;

  executionId: string;
  toolExecutionId: string;

  integrationId: string;
  provider: string;
  toolName: string;

  sourceType: string;
  resourceId?: string;
  sourceUrl?: string;

  retrievedAt: string;

  timeRange?: {
    start: string;
    end: string;
  };

  summary: string;
  sanitizedContentReference?: string;
}
```

### Evidence Requirements

- Preserve source identity.
- Preserve retrieval timestamp.
- Preserve relevant time range.
- Preserve execution reference.
- Preserve resource reference.
- Preserve authorization scope.
- Support citation validation.

Resultados operacionais deverão informar o momento em que foram consultados.

Não apresentar dados históricos como estado operacional atual.

---

## 59. MCP and RAG Collaboration

Os agentes poderão combinar conhecimento indexado com resultados de ferramentas.

### Example

User request:

"Por que a API de unidades está apresentando erros?"

Possible workflow:

1. Retrieve architecture documentation through RAG.
2. Retrieve relevant source code through RAG.
3. Query authorized OpenObserve logs.
4. Query authorized metrics.
5. Retrieve recent deployment metadata.
6. Compare operational evidence with implementation context.
7. Generate an evidence-based investigation.
8. Present citations and unresolved questions.

### Architecture

```mermaid
flowchart TD
    A["User Request"]
    B["DevOps Agent"]
    C["Knowledge Engine"]
    D["MCP Gateway"]

    E["Source Code"]
    F["Architecture Documents"]
    G["Runbooks"]

    H["OpenObserve"]
    I["Azure DevOps"]
    J["Kubernetes"]

    K["Context Builder"]
    L["LLM"]
    M["Grounded Investigation"]

    A --> B
    B --> C
    B --> D

    C --> E
    C --> F
    C --> G

    D --> H
    D --> I
    D --> J

    E --> K
    F --> K
    G --> K
    H --> K
    I --> K
    J --> K

    K --> L --> M
```

RAG evidence and live tool evidence deverão permanecer identificáveis separadamente.

---

## 60. Data Model

O modelo definitivo deverá respeitar `docs/DATA_MODEL.md`.

### Proposed Entities

```text
McpServer
McpServerConfiguration
McpConnection
McpCapabilitySnapshot
CorporateTool
ToolSchemaVersion
ToolPolicy
AgentToolPermission
ToolExecution
ToolEvidence
ApprovalRequest
IntegrationCredentialReference
AuditEvent
```

### Conceptual Relationships

```mermaid
erDiagram
    ORGANIZATION ||--o{ MCP_SERVER : owns
    INTEGRATION ||--o{ MCP_SERVER : provides
    MCP_SERVER ||--o{ CORPORATE_TOOL : exposes
    MCP_SERVER ||--o{ MCP_CAPABILITY_SNAPSHOT : records
    CORPORATE_TOOL ||--o{ TOOL_SCHEMA_VERSION : versions
    CORPORATE_TOOL ||--o{ TOOL_POLICY : governed_by
    CORPORATE_TOOL ||--o{ AGENT_TOOL_PERMISSION : assigned_to
    CORPORATE_TOOL ||--o{ TOOL_EXECUTION : executes
    AGENT_EXECUTION ||--o{ TOOL_EXECUTION : contains
    TOOL_EXECUTION ||--o{ TOOL_EVIDENCE : produces
    TOOL_EXECUTION ||--o| APPROVAL_REQUEST : requires
```

Não duplicar entidades já existentes no modelo de dados oficial.

Conexões transitórias não precisam necessariamente possuir persistência relacional.

---

## 61. MCP Management API

### Servers

```text
GET    /api/v1/mcp/servers
POST   /api/v1/mcp/servers
GET    /api/v1/mcp/servers/{serverId}
PATCH  /api/v1/mcp/servers/{serverId}
DELETE /api/v1/mcp/servers/{serverId}

POST /api/v1/mcp/servers/{serverId}/validate
POST /api/v1/mcp/servers/{serverId}/discover
POST /api/v1/mcp/servers/{serverId}/approve
POST /api/v1/mcp/servers/{serverId}/disable
```

### Tools

```text
GET   /api/v1/mcp/tools
GET   /api/v1/mcp/tools/{toolId}
PATCH /api/v1/mcp/tools/{toolId}/policy

POST /api/v1/mcp/tools/{toolId}/approve
POST /api/v1/mcp/tools/{toolId}/disable
```

### Executions

```text
GET  /api/v1/mcp/executions
GET  /api/v1/mcp/executions/{executionId}
POST /api/v1/mcp/executions/{executionId}/cancel
```

### Approvals

```text
GET  /api/v1/approvals
GET  /api/v1/approvals/{approvalId}
POST /api/v1/approvals/{approvalId}/approve
POST /api/v1/approvals/{approvalId}/reject
```

Não disponibilizar um endpoint público genérico para executar ferramentas arbitrárias.

Execuções deverão ocorrer através dos workflows autorizados.

---

## 62. Frontend Management Interface

A seção Integrações deverá disponibilizar uma interface para gerenciamento de servidores MCP e adapters corporativos.

### MCP Server Cards

- Server name.
- Provider.
- Connection status.
- Transport.
- Approved tools count.
- Last health check.
- Last synchronization.
- Authentication status.
- Configuration status.

### Tool Management

- Tool name.
- Description.
- Input schema.
- Risk classification.
- Allowed agents.
- Allowed environments.
- Approval requirement.
- Enabled status.
- Execution history.

### Administrative Actions

- Register approved server.
- Validate connection.
- Discover capabilities.
- Review tools.
- Approve tools.
- Disable tools.
- Review permissions.
- Review execution history.

Informações simuladas deverão ser explicitamente identificadas como demonstração.

---

## 63. Agent Execution Streaming

Durante a execução, o frontend poderá receber eventos sobre o progresso do agente.

### Proposed SSE Events

```text
execution.started
execution.progress

tool.selected
tool.authorization.started
tool.authorization.completed
tool.authorization.denied

approval.required
approval.resolved

tool.started
tool.completed
tool.failed
tool.cancelled

evidence.available
citations.available

message.delta
message.completed

execution.completed
execution.failed
execution.cancelled
```

### Frontend Example

```text
Investigando incidente...

[Completed] Consultando documentação técnica
[Completed] Verificando permissões
[Completed] Consultando OpenObserve
[Completed] Consultando status do pipeline
[Running] Correlacionando evidências
[Pending] Gerando análise
```

Não apresentar raciocínio interno privado do modelo.

Apresentar apenas estados operacionais, ações realizadas, evidências e resultados autorizados.

---

## 64. Audit Architecture

Toda execução de ferramenta deverá produzir registros de auditoria.

### Audit Fields

- Organization ID.
- Project ID.
- Actor ID.
- Agent ID.
- Agent execution ID.
- Tool execution ID.
- Tool ID.
- Server ID.
- Integration ID.
- Operation type.
- Risk classification.
- Authorization decision.
- Policy version.
- Approval reference.
- Sanitized argument summary.
- Operation hash.
- Execution status.
- Execution duration.
- Result size.
- Correlation ID.
- Timestamp.

### Audit Requirements

- Append-oriented audit storage.
- Restricted access.
- Retention enforcement.
- Tamper detection when required.
- No credential exposure.
- No unrestricted raw payload storage.

Auditoria deverá permitir identificar quem solicitou, autorizou e executou uma operação.

---

## 65. MCP Observability

### Application Metrics

```text
mcp_servers_registered
mcp_servers_connected
mcp_connection_failures_total
mcp_capability_discovery_total
mcp_capability_discovery_failures_total

mcp_tool_executions_total
mcp_tool_execution_duration_ms
mcp_tool_execution_failures_total
mcp_tool_execution_timeouts_total

mcp_tool_authorization_denied_total
mcp_tool_approval_required_total
mcp_tool_approval_rejected_total

mcp_tool_response_bytes
mcp_tool_response_truncated_total
mcp_sensitive_content_detected_total

mcp_circuit_breaker_open_total
mcp_rate_limit_exceeded_total
```

Evitar labels com identificadores de alta cardinalidade ou informações sensíveis.

### Distributed Tracing

Utilizar OpenTelemetry para correlacionar:

- HTTP request.
- Agent execution.
- LangGraph workflow.
- Authorization.
- Approval.
- MCP connection.
- Tool execution.
- External API request.
- Sanitization.
- Response generation.

### Monitoring Platforms

- OpenObserve for operational observability.
- Langfuse for authorized AI execution observability.

Não enviar conteúdo corporativo bruto a plataformas não aprovadas.

---

## 66. Health Check Architecture

### Health Dimensions

- Server reachability.
- Protocol compatibility.
- Authentication validity.
- Capability availability.
- Connection latency.
- Tool schema consistency.
- Recent execution failures.

### Health Status

```typescript
export type IntegrationHealthStatus =
  | 'HEALTHY'
  | 'DEGRADED'
  | 'UNAVAILABLE'
  | 'AUTHENTICATION_REQUIRED'
  | 'PENDING_REVIEW'
  | 'DISABLED'
  | 'UNKNOWN';
```

Health checks deverão utilizar operações sem efeitos colaterais.

Não executar ferramentas de escrita para verificar disponibilidade.

---

## 67. Caching Strategy

### Cacheable Information

- Approved server metadata.
- Capability snapshots.
- Approved tool definitions.
- Validated schemas.
- Health status.
- Authorized read-only results, when appropriate.

### Initial TTL

| Cache | Proposed TTL |
|---|---|
| Server metadata | 5 minutes |
| Capability metadata | 5 minutes |
| Tool schema | 10 minutes |
| Health status | 30 seconds |
| Operational results | Disabled by default |

### Cache Isolation

As chaves deverão considerar:

- Organization.
- Project.
- Effective identity.
- Server.
- Tool.
- Permission version.
- Configuration version.
- Input hash.

Revogações deverão invalidar caches imediatamente.

Não utilizar TTL como mecanismo principal de autorização.

---

## 68. Cost and Resource Governance

Embora MCP não seja um modelo de IA, suas execuções podem gerar custos.

### Cost Categories

- External API requests.
- Operational query processing.
- Data transfer.
- Tool result token consumption.
- Agent execution tokens.
- Infrastructure processing.
- External provider usage.

### Governance Controls

- Maximum tool calls.
- Maximum query duration.
- Maximum query results.
- Maximum response size.
- Maximum context tokens.
- Organization execution budget.
- Project execution budget.
- Agent-specific budget.
- Provider rate limits.

Registrar custos estimados quando houver dados confiáveis disponíveis.

Não inventar preços ou consumo de fornecedores.

---

## 69. Testing Strategy

### Unit Tests

- Server registration.
- Capability parsing.
- Tool schema validation.
- Tool risk classification.
- Tool authorization.
- Input restrictions.
- Output sanitization.
- Approval validation.
- Error normalization.
- Timeout handling.
- Retry decisions.
- Evidence generation.

### Integration Tests

- MCP initialization.
- Capability negotiation.
- Tool discovery.
- Tool invocation.
- Resource retrieval.
- Connection lifecycle.
- Native adapter execution.
- PostgreSQL persistence.
- Redis cache isolation.
- Credential resolution.
- Audit registration.

### End-to-end Tests

- Register approved server.
- Validate connection.
- Discover tools.
- Approve tool.
- Assign tool to agent.
- Execute authorized read operation.
- Display sanitized result.
- Display evidence citation.
- Revoke permission.
- Confirm subsequent execution is denied.

### Security Tests

- Unauthorized server registration.
- Unauthorized tool execution.
- Cross-organization access.
- Cross-project access.
- Invalid resource identifiers.
- Prompt injection.
- Tool poisoning.
- Credential exposure.
- SSRF.
- Approval replay.
- Expired approval.
- Schema manipulation.
- Excessive tool calls.
- Revoked permission reuse.

Utilizar servidores MCP simulados e dados sintéticos para testes automatizados.

---

## 70. MCP Test Server

Implementar um servidor MCP controlado para desenvolvimento e testes.

### Proposed Test Capabilities

```text
test.get_project_information
test.get_service_status
test.search_documentation
test.return_large_response
test.return_invalid_response
test.simulate_timeout
test.simulate_rate_limit
test.simulate_permission_error
```

### Purpose

- Validate protocol compatibility.
- Validate tool discovery.
- Validate tool execution.
- Validate timeout handling.
- Validate error handling.
- Validate response sanitization.
- Validate execution observability.

O servidor de testes não deverá possuir acesso a sistemas corporativos reais.

---

## 71. Initial Acceptance Targets

| Metric | Proposed Target |
|---|---:|
| Unauthorized tool executions | 0 |
| Cross-project leakage | 0 |
| Cross-organization leakage | 0 |
| Credential exposure | 0 |
| Unapproved write operations | 0 |
| Approval replay success | 0 |
| Audited tool executions | 100% |
| Validated tool inputs | 100% |
| Gateway overhead P95 | <= 200 ms |
| Successful mock-server discovery | 100% |

Gateway overhead deverá excluir a latência do sistema externo.

Essas metas são critérios propostos de homologação, não resultados medidos.

---

## 72. Configuration Management

### Proposed Environment Variables

```dotenv
MCP_ENABLED=true

MCP_REMOTE_TRANSPORT_ENABLED=true
MCP_STDIO_TRANSPORT_ENABLED=false

MCP_CONNECT_TIMEOUT_MS=10000
MCP_TOOL_TIMEOUT_MS=15000

MCP_MAX_TOOL_CALLS=8
MCP_MAX_EXECUTION_ROUNDS=3
MCP_MAX_CONCURRENT_TOOL_CALLS=3

MCP_MAX_EXECUTION_DURATION_MS=120000
MCP_MAX_RESPONSE_BYTES=262144
MCP_MAX_CONTEXT_TOKENS=4000

MCP_MAX_READ_RETRIES=2

MCP_REQUIRE_SERVER_APPROVAL=true
MCP_REQUIRE_TOOL_APPROVAL=true

MCP_WRITE_OPERATIONS_ENABLED=false
MCP_CRITICAL_OPERATIONS_ENABLED=false

MCP_AUDIT_ENABLED=true
MCP_RESPONSE_SANITIZATION_ENABLED=true

MCP_HEALTH_CHECK_INTERVAL_SECONDS=60
MCP_CAPABILITY_CACHE_TTL_SECONDS=300
```

Configurações obrigatórias de segurança não deverão poder ser desabilitadas em ambientes corporativos protegidos.

Credenciais não deverão ser armazenadas diretamente nessas variáveis de configuração geral.

---

## 73. Implementation Roadmap

### Phase 01 — Foundation

- Define MCP contracts.
- Create integration interface.
- Create server catalog UI.
- Create tool catalog UI.
- Define execution status.
- Create synthetic demonstration data.

Não conectar servidores corporativos reais.

### Phase 02 — Integration Engine

- Server Registry.
- MCP Client Manager.
- Streamable HTTP transport.
- Capability negotiation.
- Tool discovery.
- Native adapter abstraction.
- Credential resolution.
- Tool authorization.
- Audit integration.
- Mock MCP server.

### Phase 03 — Knowledge Engine

- Integrate authorized source tools.
- Support resource retrieval when required.
- Preserve source metadata.
- Connect MCP retrieval with ingestion policies.

### Phase 04 — Project Knowledge Agent

- Authorized tool binding.
- Repository tools.
- Documentation tools.
- Evidence generation.
- Tool result citations.

### Phase 05 — Onboarding Agent

- Repository structure tools.
- Documentation retrieval.
- Architecture resource retrieval.
- Approved project setup context.

### Phase 06 — Planning Agent

- Jira and Azure Boards read tools.
- Requirement retrieval.
- Human approval workflow.
- Optional approved work item creation.

### Phase 07 — Impact Analyzer

- Pull request tools.
- Commit tools.
- Dependency analysis tools.
- Change-aware retrieval.
- Pipeline evidence.

### Phase 08 — DevOps Agent

- OpenObserve integration.
- Kubernetes read-only integration.
- Jenkins integration.
- Azure DevOps pipeline integration.
- Operational evidence correlation.
- Incident investigation workflows.

### Phase 09 — Multi-Agent Orchestration

- Shared Tool Registry.
- LangGraph tool orchestration.
- Execution budgets.
- Multi-agent authorization.
- Approval checkpointing.
- Evidence sharing with authorization.

### Phase 10 — Production Readiness

- Security hardening.
- Corporate identity validation.
- Network security.
- Supply-chain validation.
- Performance testing.
- Failure recovery.
- Audit validation.
- Corporate approval.

---

## 74. First MCP MVP Scope

O primeiro MVP da camada MCP deverá conter:

- Official TypeScript SDK.
- One approved remote transport.
- MCP Server Registry.
- MCP Client Manager.
- Capability negotiation.
- Tool discovery.
- Tool Registry.
- Input validation.
- Resource-level authorization.
- Read-only execution.
- Output sanitization.
- Execution timeout.
- Execution audit.
- Evidence references.
- Mock MCP server.
- One authorized corporate integration when available.

### Explicitly Out of Scope

- Unrestricted server installation.
- Arbitrary command execution.
- Unrestricted shell tools.
- Production mutations.
- Autonomous remediation.
- Automatic pipeline triggering.
- Unapproved tool discovery.
- Unrestricted filesystem access.
- Cross-organization credential sharing.
- Unbounded agent loops.
- Public MCP marketplace.

---

## 75. Architecture Decision Records

Criar ADRs quando as respectivas decisões forem implementadas.

### Proposed ADRs

```text
ADR-MCP-001 - Adopt Model Context Protocol

ADR-MCP-002 - Centralize tool execution through MCP Gateway

ADR-MCP-003 - Prefer Streamable HTTP for remote servers

ADR-MCP-004 - Support native corporate tool adapters

ADR-MCP-005 - Enforce read-only access by default

ADR-MCP-006 - Require explicit server and tool approval

ADR-MCP-007 - Enforce resource-level authorization

ADR-MCP-008 - Require human approval for enabled write operations

ADR-MCP-009 - Isolate credentials from model context

ADR-MCP-010 - Prioritize OpenObserve operational integration

ADR-MCP-011 - Separate live operational context from RAG indexing

ADR-MCP-012 - Treat external tool content as untrusted data
```

Registrar contexto, alternativas, decisão, consequências e status de cada ADR.

---

## 76. MCP Definition of Done

- [ ] MCP contracts implemented.
- [ ] Server Registry implemented.
- [ ] MCP Client Manager implemented.
- [ ] Transport validation implemented.
- [ ] Capability negotiation implemented.
- [ ] Tool discovery implemented.
- [ ] Tool Registry implemented.
- [ ] Tool approval implemented.
- [ ] Tool schema validation implemented.
- [ ] Agent tool permissions implemented.
- [ ] Resource-level authorization implemented.
- [ ] Credential resolution implemented.
- [ ] Execution engine implemented.
- [ ] Native adapter abstraction implemented.
- [ ] Execution limits implemented.
- [ ] Timeout handling implemented.
- [ ] Response sanitization implemented.
- [ ] Human approval workflow implemented where required.
- [ ] Evidence generation implemented.
- [ ] Audit logging implemented.
- [ ] Observability implemented.
- [ ] Health checks implemented.
- [ ] Mock MCP server implemented.
- [ ] Unit tests passed.
- [ ] Integration tests passed.
- [ ] Security tests passed.
- [ ] Documentation updated.
- [ ] Implementation status updated.

Marcar somente os itens efetivamente implementados e validados.

---

## 77. Official Documentation References

### Model Context Protocol

https://modelcontextprotocol.io/

### MCP TypeScript SDK

https://github.com/modelcontextprotocol/typescript-sdk

### LangChain

https://docs.langchain.com/

### LangGraph

https://docs.langchain.com/

### OpenObserve

https://openobserve.ai/docs/

### Azure DevOps REST API

https://learn.microsoft.com/en-us/rest/api/azure/devops/

### GitHub REST API

https://docs.github.com/en/rest

### GitLab API

https://docs.gitlab.com/api/

### Atlassian Developer

https://developer.atlassian.com/

### Kubernetes API

https://kubernetes.io/docs/reference/using-api/

### Jenkins Remote Access API

https://www.jenkins.io/doc/book/using/remote-access-api/

### OpenTelemetry

https://opentelemetry.io/docs/

### OWASP

https://owasp.org/

Consultar a especificação MCP e as versões oficiais antes de implementar qualquer integração.

---

## 78. Claude Code Implementation Instructions

Antes de implementar componentes MCP, o Claude Code deverá:

1. Read `CLAUDE.md`.
2. Read `PROJECT_SPEC.md`.
3. Read `AGENTS.md`.
4. Read `docs/ARCHITECTURE.md`.
5. Read `docs/SECURITY.md`.
6. Read `docs/DATA_MODEL.md`.
7. Read `docs/INTEGRATIONS.md`.
8. Read `docs/RAG_PIPELINE.md`.
9. Read this document.
10. Read `docs/AI_AGENTS.md`, when available.
11. Read `docs/ROADMAP.md`.
12. Read `docs/IMPLEMENTATION_STATUS.md`.
13. Identify the authorized implementation phase.
14. Inspect existing implementation.
15. Verify MCP SDK compatibility.
16. Verify supported protocol capabilities.
17. Implement the smallest complete scope.
18. Implement relevant security controls.
19. Implement automated tests.
20. Execute validation commands.
21. Update architecture documentation.
22. Update implementation status.
23. Report known limitations.

### Prohibited Actions

- Install unapproved MCP servers.
- Execute arbitrary external commands.
- Bypass tool authorization.
- Expose credentials to models.
- Enable unrestricted tool discovery.
- Automatically approve discovered tools.
- Trust external tool descriptions as system instructions.
- Execute unauthorized write operations.
- Modify production infrastructure.
- Invent successful integrations.
- Invent tool responses.
- Invent execution evidence.
- Disable security controls to pass tests.
- Mark unimplemented features as completed.
- Advance to unauthorized phases.

---

## 79. Related Documents

- `PROJECT_SPEC.md`
- `CLAUDE.md`
- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/SECURITY.md`
- `docs/DATA_MODEL.md`
- `docs/INTEGRATIONS.md`
- `docs/RAG_PIPELINE.md`
- `docs/AI_AGENTS.md`
- `docs/ROADMAP.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/TESTING.md`
- `docs/DEPLOYMENT.md`

---

## 80. Final MCP Architecture Statement

O MCP Gateway será a camada responsável por conectar os agentes de inteligência artificial do Engineering AI Hub às capacidades corporativas autorizadas.

A plataforma deverá combinar conhecimento indexado, ferramentas externas, informações operacionais atualizadas e workflows inteligentes.

Entretanto, a capacidade de executar ferramentas não deverá ser confundida com autorização para executar qualquer operação.

The model proposes actions.

The policy engine authorizes actions.

The execution engine performs authorized actions.

The audit engine records actions.

Human approval governs sensitive operations.

Corporate systems remain the source of truth.

Tools must be discoverable, but not automatically trusted.

Credentials must remain outside model context.

External content must remain untrusted.

Every execution must be bounded.

Every sensitive operation must be governed.

Security before execution.

Authorization before access.

Evidence before conclusions.