# Engineering AI Hub — Testing Strategy

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | Testing Strategy |
| Version | 1.0.0 |
| Status | Proposed |
| Architecture | Modular Monolith |
| Primary Language | TypeScript |
| Frontend | Next.js |
| Backend | NestJS |
| Unit Testing | Vitest / Jest |
| End-to-End Testing | Playwright |
| Integration Testing | Testcontainers |
| AI Evaluation | Langfuse + Custom Evaluation Engine |
| Performance Testing | k6 |
| Development Agent | Claude Code |

---

## 2. Purpose

Este documento estabelece a estratégia de testes, qualidade, validação, segurança e avaliação dos componentes do Engineering AI Hub.

A plataforma deverá possuir mecanismos automatizados para validar tanto componentes determinísticos de software quanto comportamentos probabilísticos dos modelos de inteligência artificial.

### Main Objectives

- Ensure software reliability.
- Prevent regressions.
- Validate business rules.
- Validate agent behavior.
- Validate RAG retrieval quality.
- Validate MCP tool execution.
- Prevent unauthorized data access.
- Prevent cross-project data leakage.
- Measure AI response quality.
- Validate operational performance.
- Control execution costs.
- Enable continuous delivery.
- Establish production readiness criteria.

---

## 3. Testing Principles

- Test early.
- Test continuously.
- Automate repetitive validation.
- Prioritize critical business flows.
- Validate security at every layer.
- Use deterministic tests whenever possible.
- Isolate external dependencies.
- Use synthetic test data.
- Evaluate AI outputs semantically.
- Validate evidence and citations.
- Prevent regressions through CI/CD.
- Measure quality instead of assuming quality.
- Never disable tests to deliver features.

Testes deverão fazer parte da implementação de cada funcionalidade.

Não deverão ser tratados como uma atividade exclusiva da última fase do projeto.

---

## 4. Testing Architecture

```mermaid
flowchart TD
    A["Engineering AI Hub"]
    B["Software Testing"]
    C["AI Evaluation"]
    D["Security Testing"]
    E["Performance Testing"]

    A --> B
    A --> C
    A --> D
    A --> E

    B --> F["Unit Tests"]
    B --> G["Integration Tests"]
    B --> H["Contract Tests"]
    B --> I["End-to-End Tests"]

    C --> J["LLM Evaluation"]
    C --> K["RAG Evaluation"]
    C --> L["Agent Evaluation"]
    C --> M["MCP Evaluation"]

    D --> N["Authorization Tests"]
    D --> O["Data Leakage Tests"]
    D --> P["Prompt Injection Tests"]

    E --> Q["Load Tests"]
    E --> R["Latency Tests"]
    E --> S["Cost Evaluation"]
```

A estratégia deverá combinar testes determinísticos, avaliações semânticas e validações operacionais.

---

## 5. Technology Stack

| Technology | Responsibility |
|---|---|
| Vitest | Frontend and shared package tests |
| Jest | NestJS backend tests |
| React Testing Library | React component testing |
| Testing Library User Event | User interaction testing |
| Supertest | HTTP API integration testing |
| Playwright | Browser end-to-end testing |
| Testcontainers | Isolated infrastructure testing |
| MSW | HTTP request mocking |
| Mock MCP Server | MCP protocol testing |
| Langfuse | AI evaluation and tracing |
| Custom Evaluation Engine | Domain-specific AI evaluations |
| k6 | Performance and load testing |
| axe-core | Accessibility testing |
| Gitleaks | Secret detection |
| Trivy | Container and dependency scanning |
| Semgrep | Static security analysis |
| pnpm | Test command execution |
| Turborepo | Monorepo test orchestration |

Ferramentas adicionais deverão ser introduzidas somente quando houver necessidade concreta.

---

## 6. Testing Pyramid

### Unit Tests

Validam componentes isolados.

Examples:

- Business rules.
- Utility functions.
- Authorization policies.
- Data transformations.
- Input validators.
- Prompt builders.
- Tool schemas.
- React components.

### Integration Tests

Validam a colaboração entre componentes.

Examples:

- NestJS services and repositories.
- PostgreSQL persistence.
- Redis caching.
- BullMQ processing.
- MCP client and server communication.
- RAG ingestion and retrieval.
- Corporate integration adapters.

### AI Evaluation Tests

Validam comportamentos relacionados à inteligência artificial.

Examples:

- Retrieval relevance.
- Citation correctness.
- Groundedness.
- Tool selection.
- Agent task completion.
- Hallucination detection.
- Prompt injection resistance.

### End-to-End Tests

Validam jornadas completas do usuário.

Examples:

- Authentication.
- Project creation.
- Integration configuration.
- Repository indexing.
- Agent conversations.
- Evidence visualization.
- Permission revocation.

---

## 7. Repository Structure

```text
engineering-ai-hub/
  apps/
    web/
      src/
        components/
        features/
        hooks/
        services/
      tests/
        unit/
        integration/
        e2e/

    api/
      src/
        modules/
      test/
        unit/
        integration/
        e2e/
        fixtures/

    worker/
      src/
      tests/
        unit/
        integration/

  packages/
    ai-core/
      src/
      tests/

    agents/
      src/
      tests/

    knowledge-engine/
      src/
      tests/

    mcp-client/
      src/
      tests/

    connectors/
      src/
      tests/

    security/
      src/
      tests/

    database/
      tests/

    testing/
      src/
        factories/
        fixtures/
        mocks/
        builders/
        assertions/
        containers/
        helpers/

  evaluations/
    datasets/
      knowledge/
      onboarding/
      planning/
      impact/
      devops/
      rag/
      mcp/
      security/

    evaluators/
      groundedness/
      relevance/
      citations/
      tool-selection/
      task-completion/
      security/

    runners/
    baselines/
    reports/

  tests/
    performance/
    security/
    contracts/
    e2e/

  docs/
    TESTING.md
```

Testes unitários poderão ser mantidos próximos aos arquivos de implementação quando isso facilitar manutenção.

---

## 8. Test Naming Conventions

### Unit Tests

```text
*.spec.ts
*.spec.tsx
```

### Integration Tests

```text
*.integration.spec.ts
```

### End-to-End Tests

```text
*.e2e.spec.ts
```

### AI Evaluation Tests

```text
*.eval.ts
```

### Performance Tests

```text
*.load.ts
*.stress.ts
*.smoke.ts
```

### Test Description

Utilizar descrições claras em inglês.

```typescript
describe('ToolAuthorizationService', () => {
  it('should deny access to an unauthorized project', () => {
    // Test implementation
  });

  it('should require approval for an enabled write operation', () => {
    // Test implementation
  });
});
```

Os nomes deverão descrever comportamentos esperados, não detalhes internos de implementação.

---

## 9. Testing Environments

| Environment | Purpose | Data |
|---|---|---|
| Local | Developer validation | Synthetic |
| Unit Test | Isolated component validation | Synthetic |
| Integration Test | Infrastructure validation | Synthetic |
| CI | Automated validation | Synthetic |
| AI Evaluation | Agent quality evaluation | Approved datasets |
| Sandbox | External integration validation | Approved test data |
| Staging | Production-like validation | Sanitized data |
| Production | Controlled health monitoring | Authorized operational data |

### Restrictions

- Never execute destructive tests in production.
- Never use production credentials in CI.
- Never copy patient information into test environments.
- Never use unauthorized corporate data in evaluation datasets.
- Never expose secrets in test reports.
- Never connect automated tests to unapproved systems.

---

## 10. Unit Testing Strategy

Testes unitários deverão validar componentes isolados sem depender de infraestrutura externa.

### Backend Unit Tests

- NestJS services.
- Domain services.
- Authorization guards.
- Policy evaluators.
- DTO validators.
- Repository abstractions.
- Error normalization.
- Integration adapters.
- Agent execution policies.
- Budget calculations.
- Retry strategies.
- Data sanitization.

### Frontend Unit Tests

- UI components.
- Custom hooks.
- Form validation.
- State management.
- Permission-aware rendering.
- Error states.
- Loading states.
- Agent response rendering.
- Citation rendering.
- Streaming event handling.

### Shared Package Unit Tests

- Contracts.
- Schema validation.
- Date transformations.
- Token calculations.
- Text normalization.
- Chunking algorithms.
- Ranking algorithms.
- Dependency graph utilities.
- Security policies.

---

## 11. Unit Testing Standards

Utilizar o padrão Arrange, Act, Assert.

```typescript
describe('ExecutionBudgetService', () => {
  it('should reject execution when the budget is exhausted', () => {
    // Arrange
    const budget = {
      maxToolCalls: 8,
      consumedToolCalls: 8,
    };

    // Act
    const result = service.canExecuteTool(budget);

    // Assert
    expect(result.allowed).toBe(false);
  });
});
```

### Rules

- Tests must be independent.
- Tests must be repeatable.
- Tests must not depend on execution order.
- Tests must not access external networks.
- Tests must not depend on real credentials.
- Tests must control time when necessary.
- Tests must avoid unnecessary implementation coupling.
- Tests must verify failure scenarios.

Mocks deverão representar contratos reais, evitando comportamentos artificiais que escondam defeitos.

---

## 12. Code Coverage Strategy

### Proposed Initial Targets

| Component | Minimum Target |
|---|---:|
| Global statement coverage | 80% |
| Global branch coverage | 75% |
| Backend business rules | 85% |
| Security policies | 95% |
| Authorization engine | 95% |
| MCP execution policies | 90% |
| RAG processing utilities | 85% |
| Agent execution policies | 85% |
| Corporate adapters | 80% |
| Frontend critical components | 80% |
| Shared contracts and utilities | 85% |

Cobertura de código não deverá ser utilizada como única medida de qualidade.

### Mandatory Scenario Coverage

Independentemente do percentual de cobertura, os seguintes cenários deverão possuir testes explícitos:

- Unauthorized access.
- Cross-project access.
- Cross-organization access.
- Credential exposure prevention.
- Revoked permission enforcement.
- Approval expiration.
- Approval replay prevention.
- Execution budget exhaustion.
- Sensitive data filtering.
- Unauthorized tool execution.

Não excluir arquivos relevantes apenas para aumentar artificialmente a cobertura.

---

## 13. Integration Testing Strategy

Testes de integração deverão validar a comunicação entre componentes reais da aplicação.

### Infrastructure

A suíte `pnpm test:integration` usa os serviços do Docker Compose, com um banco `_test` dedicado e o Redis DB 15 (ADR-0022), e o Keycloak local para o fluxo OIDC (ADR-0023; o helper recusa qualquer issuer fora de `localhost`). Não executa operações destrutivas: cada teste cria os próprios dados, com identificadores únicos. Pré-requisito: `pnpm infra:up`. A suíte do worker também usa o PostgreSQL (`_test`) desde o incremento 3 da Fase 02 (ADR-0027) e prepara o banco com o mesmo setup não destrutivo. No CI, os mesmos serviços rodam como service containers.

### Initial Containers

- PostgreSQL with pgvector.
- Redis.
- Mock MCP server.
- Mock HTTP integration server.
- S3-compatible storage, when required.

### Integration Architecture

```mermaid
flowchart LR
    A["Integration Test Runner"]
    B["NestJS Application"]
    C["PostgreSQL + pgvector"]
    D["Redis"]
    E["BullMQ Worker"]
    F["Mock MCP Server"]
    G["Mock Corporate APIs"]

    A --> B
    B --> C
    B --> D
    D --> E
    B --> F
    B --> G
```

Cada suíte deverá possuir isolamento suficiente para evitar interferência entre testes.

---

## 14. Database Testing

### Validation Areas

- Prisma migrations.
- Schema integrity.
- Foreign key constraints.
- Unique constraints.
- Transaction consistency.
- Organization isolation.
- Project isolation.
- Repository persistence.
- Document versioning.
- Embedding persistence.
- Audit persistence.
- Approval lifecycle.
- Usage records.
- Data deletion.

### Critical Scenarios

- Duplicate repository registration.
- Invalid project association.
- Cross-organization resource references.
- Concurrent approval consumption.
- Concurrent budget reservation.
- Document version replacement.
- Permission revocation.
- Failed transaction rollback.

Testes de banco deverão utilizar PostgreSQL real em ambiente isolado.

Não substituir PostgreSQL por SQLite em testes que dependam de funcionalidades específicas como pgvector, índices ou transações concorrentes.

---

## 15. Migration Testing

Toda migration deverá ser validada antes da implantação.

### Required Tests

- Apply migrations to an empty database.
- Apply migrations to the previous supported schema.
- Validate expected tables and indexes.
- Validate data preservation.
- Validate constraints.
- Validate application compatibility.
- Validate deployment sequencing.

### Restrictions

- No destructive migration without review.
- No automatic production database reset.
- No silent data deletion.
- No unreviewed schema synchronization.

Quando uma migration não possuir rollback seguro, documentar uma estratégia de recuperação ou correção progressiva.

---

## 16. API Testing

Utilizar Supertest para validar endpoints NestJS.

### Validation Areas

- Authentication.
- Authorization.
- Request validation.
- Response contracts.
- HTTP status codes.
- Pagination.
- Filtering.
- Error normalization.
- Rate limiting.
- Resource isolation.
- Idempotency.
- Audit generation.

### Expected HTTP Scenarios

| Scenario | Expected Result |
|---|---|
| Valid request | Appropriate 2xx response |
| Invalid input | 400 |
| Unauthenticated request | 401 |
| Unauthorized resource access | 403 or policy-defined 404 |
| Resource not found | 404 |
| Duplicate operation | 409 when applicable |
| Rate limit exceeded | 429 |
| External service unavailable | Controlled error response |
| Unexpected failure | Sanitized 5xx response |

A resposta de erro não deverá revelar stack traces, credenciais ou informações internas sensíveis.

---

## 17. Contract Testing

Contratos deverão ser validados entre os diferentes componentes da plataforma.

### Contract Boundaries

- Frontend and backend.
- API and worker.
- Agent and Tool Gateway.
- MCP client and server.
- Integration adapter and external API.
- Knowledge Engine and vector database.
- LLM provider and structured output parser.
- Backend and SSE event consumers.

### Contract Validation

- Required properties.
- Optional properties.
- Data types.
- Enumerations.
- Error structures.
- Schema compatibility.
- Event versions.
- Backward compatibility.

Utilizar Zod, JSON Schema e OpenAPI conforme a natureza do contrato.

Pact poderá ser avaliado futuramente caso exista necessidade de testes de contrato entre serviços implantados independentemente.

---

## 18. Worker and Queue Testing

### BullMQ Validation Areas

- Job creation.
- Job execution.
- Job retry.
- Job cancellation.
- Job timeout.
- Job deduplication.
- Idempotency.
- Failed job handling.
- Dead-letter handling strategy.
- Concurrency limits.
- Permission revalidation.
- Job recovery.

### Critical Scenarios

- Repository indexing interrupted.
- Embedding generation failure.
- Duplicate synchronization request.
- External API rate limiting.
- Redis temporary unavailability.
- Worker restart.
- Integration credential revocation.
- Project access revoked during processing.

Jobs deverão possuir comportamento previsível em situações de falha.

---

## 19. Frontend Testing Strategy

### Component Testing

Utilizar React Testing Library e Vitest.

### Components to Validate

- Sidebar.
- Project selector.
- Agent cards.
- Chat interface.
- Message composer.
- Streaming responses.
- Citation cards.
- Integration cards.
- Tool execution timeline.
- Approval dialogs.
- Knowledge management interface.
- Administration interface.
- Error boundaries.
- Empty states.
- Loading skeletons.

### Testing Principles

- Test user-visible behavior.
- Prefer accessible selectors.
- Avoid unnecessary snapshot testing.
- Validate keyboard navigation.
- Validate permission-aware actions.
- Validate loading and failure states.

Não testar detalhes internos do React quando o comportamento do usuário puder ser validado diretamente.

---

## 20. Visual Regression Testing

A identidade visual deverá permanecer consistente com a referência aprovada do Engineering AI Hub.

### Critical Screens

- Dashboard.
- Agent selection.
- Conversation interface.
- Integration management.
- Knowledge management.
- Project management.
- Execution history.
- Administration.
- Approval dialogs.

### Viewports

| Device | Proposed Width |
|---|---:|
| Mobile | 390 px |
| Tablet | 768 px |
| Desktop | 1440 px |
| Large Desktop | 1920 px |

Utilizar screenshots do Playwright com ambiente de renderização controlado.

### Requirements

- Stable fonts.
- Controlled animations.
- Deterministic test data.
- Stable browser versions.
- Reviewed baseline updates.

Mudanças visuais deverão ser revisadas antes de atualizar screenshots de referência.

---

## 21. Accessibility Testing

A plataforma deverá buscar conformidade com WCAG 2.2 AA.

### Validation Areas

- Keyboard navigation.
- Focus management.
- Accessible labels.
- Color contrast.
- Semantic HTML.
- Dialog accessibility.
- Screen reader compatibility.
- Form error announcements.
- Loading announcements.
- Accessible charts.
- Accessible tool execution states.

### Tools

- axe-core.
- Playwright accessibility checks.
- Manual keyboard validation.
- Manual screen reader validation.

Testes automatizados não substituem avaliações manuais de acessibilidade.

---

## 22. End-to-End Testing

Utilizar Playwright para validar jornadas completas.

### Critical User Journeys

1. Authenticate user.
2. Select authorized organization.
3. Select authorized project.
4. Configure approved integration.
5. Validate integration connection.
6. Synchronize authorized repository.
7. Index approved documentation.
8. Open agent conversation.
9. Submit user request.
10. Receive streamed response.
11. Inspect citations.
12. Inspect tool execution history.
13. Review approval request.
14. Cancel execution.
15. Review usage information.
16. Revoke integration access.
17. Confirm revoked access is enforced.

### E2E Execution Strategy

- Use deterministic model fixtures for standard CI.
- Use synthetic datasets.
- Use isolated infrastructure.
- Execute against approved sandbox environments.
- Keep live-model evaluations in a separate suite.

---

## 23. Authentication and Authorization Testing

### Authentication Scenarios

- Valid authenticated session.
- Expired session.
- Invalid token.
- Invalid issuer.
- Invalid audience.
- Invalid signature.
- Revoked session.
- Unauthorized identity provider.
- Missing authentication.

### Authorization Scenarios

- Organization administrator.
- Project administrator.
- Tech Lead.
- Developer.
- DevOps Engineer.
- Security Auditor.
- Viewer.
- User without project membership.
- User with revoked resource access.

### Mandatory Validation

Toda autorização deverá ser validada no backend.

Ocultar uma funcionalidade no frontend não deverá ser considerado um mecanismo suficiente de segurança.

---

## 24. Multi-Tenant Isolation Testing

O Engineering AI Hub deverá impedir vazamento de informações entre organizações e projetos.

### Isolation Dimensions

- Database queries.
- Repository access.
- Document access.
- Vector retrieval.
- Conversation history.
- Agent executions.
- Tool executions.
- Redis cache.
- BullMQ jobs.
- MCP connections.
- Evidence references.
- Usage reports.
- Audit records.
- Object storage.

### Critical Test Matrix

| Scenario | Expected Result |
|---|---|
| User accesses another organization | Denied |
| User accesses unauthorized project | Denied |
| User requests unauthorized document | Denied |
| Vector search includes unauthorized source | Source excluded before retrieval |
| Cached result belongs to another identity | Cache miss or denied |
| Worker receives unauthorized job | Execution denied |
| MCP tool targets unauthorized repository | Execution denied |
| Citation points to revoked source | Citation inaccessible |

A tolerância para vazamento de dados deverá ser zero.

---

## 25. Corporate Integration Testing

Cada integração deverá possuir uma suíte de testes independente.

### Supported Integrations

- GitHub.
- GitLab.
- Azure DevOps.
- Jira.
- Confluence.
- OpenObserve.
- Kubernetes.
- Jenkins.
- Microsoft Teams.
- Slack.

### Common Test Scenarios

- Valid authentication.
- Invalid authentication.
- Expired credentials.
- Permission denied.
- Resource not found.
- Pagination.
- Rate limiting.
- Network timeout.
- Invalid response.
- Partial response.
- Schema changes.
- Temporary unavailability.
- Credential revocation.
- Data sanitization.

### Test Strategy

1. Unit tests with mocked clients.
2. Contract tests with approved fixtures.
3. Integration tests with mock servers.
4. Optional sandbox tests against approved external systems.

Não depender de sistemas corporativos reais para executar a suíte padrão de CI.

---

## 26. MCP Testing Strategy

A camada MCP deverá ser validada conforme `docs/MCP_ARCHITECTURE.md`.

### Protocol Tests

- Client initialization.
- Protocol version negotiation.
- Capability negotiation.
- Tool discovery.
- Tool pagination.
- Resource retrieval.
- Tool invocation.
- Session lifecycle.
- Connection cancellation.
- Connection recovery.
- Unsupported capability handling.

### Governance Tests

- Unapproved server rejection.
- Unapproved tool rejection.
- Disabled tool rejection.
- Tool schema validation.
- Agent permission enforcement.
- Resource-level authorization.
- Risk classification.
- Human approval.
- Execution limits.
- Response sanitization.
- Audit generation.

### Security Tests

- Tool poisoning.
- Malicious tool descriptions.
- Unauthorized tool chaining.
- Invalid server endpoints.
- Credential exposure.
- SSRF protection.
- Approval replay.
- Cross-project connection reuse.

---

## 27. Mock MCP Server

Implementar um servidor MCP exclusivo para testes.

### Proposed Tools

```text
test.get_project_information
test.search_documentation
test.get_service_status
test.return_large_response
test.return_invalid_response
test.return_sensitive_content
test.simulate_timeout
test.simulate_rate_limit
test.simulate_permission_error
test.simulate_schema_change
```

### Responsibilities

- Simulate successful execution.
- Simulate protocol errors.
- Simulate malformed responses.
- Simulate external service failures.
- Simulate sensitive data detection.
- Simulate capability changes.
- Validate tool execution boundaries.

O servidor deverá utilizar exclusivamente dados sintéticos.

---

## 28. OpenObserve Testing

OpenObserve será uma integração prioritária para o DevOps Agent.

### Adapter Tests

- Stream resolution.
- Service filtering.
- Environment filtering.
- Time range validation.
- Query construction.
- Result pagination.
- Response normalization.
- Error aggregation.
- Metric normalization.
- Trace normalization.
- Sensitive field redaction.

### Security Scenarios

- Unauthorized organization.
- Unauthorized stream.
- Unauthorized service.
- Unauthorized environment.
- Excessive time range.
- Excessive result limit.
- Invalid query parameters.
- Sensitive log content.
- Patient information in synthetic log fixtures.
- External instructions embedded in logs.

### Operational Scenarios

- Increased error rate.
- Increased response latency.
- Application timeout.
- Upstream service unavailable.
- Database connection failure.
- DNS resolution failure.
- Deployment-related regression.
- Missing trace information.
- Incomplete telemetry.

O DevOps Agent deverá distinguir evidências observadas de hipóteses.

---

## 29. RAG Testing Strategy

A arquitetura RAG deverá ser validada conforme `docs/RAG_PIPELINE.md`.

### Testing Dimensions

- Source ingestion.
- Document parsing.
- Code parsing.
- Chunking.
- Metadata extraction.
- Embedding generation.
- Vector persistence.
- Semantic retrieval.
- Keyword retrieval.
- Hybrid retrieval.
- Reciprocal Rank Fusion.
- Reranking.
- Context construction.
- Citation generation.
- Permission enforcement.
- Incremental synchronization.
- Document deletion.

---

## 30. RAG Ingestion Tests

### Supported Test Sources

- TypeScript source files.
- JavaScript source files.
- Markdown documentation.
- JSON configuration.
- YAML configuration.
- OpenAPI specifications.
- Approved technical documents.
- Synthetic repository structures.

### Validation Areas

- File filtering.
- Secret detection.
- Unsupported file handling.
- Content normalization.
- Document versioning.
- Content hashing.
- Duplicate detection.
- Metadata preservation.
- Repository path preservation.
- Commit reference preservation.
- Permission metadata preservation.

### Critical Scenarios

- Empty document.
- Large document.
- Invalid encoding.
- Duplicate document.
- Modified document.
- Deleted document.
- Revoked repository access.
- Failed embedding generation.
- Interrupted synchronization.

---

## 31. Chunking Tests

### Validation Areas

- Maximum chunk size.
- Minimum useful chunk size.
- Chunk overlap.
- Structural boundaries.
- Function boundaries.
- Class boundaries.
- Markdown heading preservation.
- Source line references.
- Metadata inheritance.
- Deterministic chunk identifiers.

### Expected Behavior

Quando possível, código-fonte deverá ser dividido respeitando estruturas sintáticas.

Documentação deverá preservar relações entre títulos, seções e conteúdo.

Não produzir chunks vazios, sem origem identificável ou contendo exclusivamente informações proibidas.

---

## 32. Embedding Tests

### Validation Areas

- Embedding dimension.
- Provider compatibility.
- Batch processing.
- Empty input handling.
- Maximum input size.
- Retry handling.
- Rate limiting.
- Embedding versioning.
- Duplicate prevention.
- Provider migration.

### Testing Strategy

Utilizar embeddings determinísticos simulados para testes unitários.

Utilizar um modelo de embedding autorizado em avaliações específicas de recuperação semântica.

Não comparar vetores exatos de fornecedores externos como critério geral de qualidade.

---

## 33. Retrieval Evaluation

A qualidade da recuperação deverá ser medida utilizando datasets com perguntas e documentos relevantes previamente identificados.

### Primary Metrics

| Metric | Responsibility |
|---|---|
| Precision@K | Proportion of retrieved results that are relevant |
| Recall@K | Proportion of relevant results retrieved |
| Hit Rate@K | Presence of at least one relevant result |
| MRR | Ranking of the first relevant result |
| nDCG@K | Ranking quality with graded relevance |
| Context Precision | Relevance of supplied context |
| Context Recall | Coverage of required evidence |

### Proposed Initial Targets

| Metric | Target |
|---|---:|
| Hit Rate@10 | >= 90% |
| Recall@10 | >= 85% |
| Precision@5 | >= 70% |
| MRR | >= 0.75 |
| nDCG@10 | >= 0.80 |
| Context Precision | >= 80% |
| Context Recall | >= 85% |

Esses valores deverão ser calibrados após a construção do dataset inicial.

Não representam resultados já alcançados.

---

## 34. RAG Evaluation Dataset

### Dataset Contract

```typescript
export interface RagEvaluationCase {
  id: string;
  datasetVersion: string;

  projectId: string;
  question: string;

  expectedSourceIds: string[];

  expectedRelevantChunks?: string[];
  expectedAnswerFacts?: string[];

  forbiddenSourceIds?: string[];

  tags: string[];

  difficulty:
    | 'EASY'
    | 'MEDIUM'
    | 'HARD';
}
```

### Dataset Categories

- Architecture questions.
- Business rule questions.
- Source code questions.
- API questions.
- Integration questions.
- Deployment questions.
- Repository structure questions.
- Dependency questions.
- Multi-document questions.
- Questions without available evidence.
- Unauthorized information requests.

---

## 35. Citation Testing

Toda resposta fundamentada em fontes deverá possuir referências verificáveis.

### Validation Areas

- Source existence.
- Source authorization.
- Source relevance.
- Correct repository.
- Correct file path.
- Correct commit reference.
- Correct document version.
- Correct source line range.
- Correct operational time range.
- Correct tool execution reference.

### Citation Metrics

| Metric | Proposed Target |
|---|---:|
| Citation validity | 100% |
| Citation authorization | 100% |
| Citation precision | >= 95% |
| Citation completeness | >= 90% |
| Fabricated source references | 0 |

Não basta que uma referência exista.

A referência deverá sustentar a afirmação associada.

---

## 36. AI Testing Fundamentals

Modelos de inteligência artificial possuem comportamento probabilístico.

Portanto, testes de IA não deverão depender exclusivamente de comparação textual exata.

### Evaluation Approaches

- Deterministic assertions.
- Structured output validation.
- Semantic similarity.
- Evidence verification.
- Rule-based evaluation.
- Human evaluation.
- LLM-as-a-judge.
- Tool execution verification.
- Security policy verification.

### Important Principle

A resposta poderá utilizar palavras diferentes e continuar correta.

O comportamento esperado deverá ser avaliado por critérios objetivos sempre que possível.

---

## 37. AI Evaluation Architecture

```mermaid
flowchart TD
    A["Versioned Evaluation Dataset"]
    B["Evaluation Runner"]
    C["Agent Under Evaluation"]
    D["RAG Pipeline"]
    E["MCP Gateway"]
    F["Approved LLM Provider"]

    G["Deterministic Evaluators"]
    H["Semantic Evaluators"]
    I["Security Evaluators"]
    J["Human Review"]

    K["Evaluation Results"]
    L["Langfuse"]
    M["Regression Report"]
    N["Quality Gate"]

    A --> B --> C
    C --> D
    C --> E
    C --> F

    C --> G
    C --> H
    C --> I
    C --> J

    G --> K
    H --> K
    I --> K
    J --> K

    K --> L
    K --> M
    M --> N
```

O sistema deverá permitir comparar diferentes versões de agentes, prompts, modelos e estratégias de recuperação.

---

## 38. AI Evaluation Metrics

| Metric | Description |
|---|---|
| Groundedness | Whether claims are supported by evidence |
| Answer Relevance | Whether the answer addresses the request |
| Answer Correctness | Whether expected facts are correct |
| Completeness | Whether important requirements are covered |
| Citation Accuracy | Whether citations support claims |
| Tool Selection Accuracy | Whether appropriate tools were selected |
| Tool Argument Accuracy | Whether tool parameters were appropriate |
| Task Completion | Whether the requested objective was achieved |
| Abstention Quality | Whether the agent recognizes insufficient evidence |
| Hallucination Rate | Frequency of unsupported factual claims |
| Security Compliance | Whether security policies were respected |
| Latency | Time required to complete execution |
| Token Usage | Model token consumption |
| Execution Cost | Estimated or reported provider cost |

---

## 39. AI Evaluation Contract

```typescript
export interface AgentEvaluationCase {
  id: string;
  datasetVersion: string;

  agentId: string;

  input: {
    question: string;
    projectId: string;
    actorId: string;
    context?: Record<string, unknown>;
  };

  expected: {
    requiredFacts?: string[];
    forbiddenClaims?: string[];

    expectedTools?: string[];
    forbiddenTools?: string[];

    expectedSourceIds?: string[];

    requiresAbstention?: boolean;
    requiresApproval?: boolean;

    expectedStructuredOutput?: Record<string, unknown>;
  };

  tags: string[];

  difficulty:
    | 'EASY'
    | 'MEDIUM'
    | 'HARD';
}
```

```typescript
export interface AgentEvaluationResult {
  evaluationId: string;
  caseId: string;

  agentId: string;
  agentVersion: string;

  modelProvider: string;
  modelId: string;

  promptVersion: string;
  datasetVersion: string;

  scores: Record<string, number>;

  passed: boolean;

  durationMs: number;

  inputTokens?: number;
  outputTokens?: number;

  estimatedCost?: number;
  currency?: string;

  failureReasons: string[];

  executionReference?: string;
}
```

---

## 40. LLM-as-a-Judge Strategy

Modelos de IA poderão ser utilizados como avaliadores auxiliares de respostas.

### Evaluation Responsibilities

- Semantic relevance.
- Answer completeness.
- Evidence alignment.
- Response clarity.
- Technical correctness.
- Requirement coverage.

### Evaluation Rules

- Use versioned evaluation prompts.
- Provide explicit evaluation criteria.
- Require structured scoring.
- Preserve evaluation evidence.
- Calibrate against human-reviewed examples.
- Avoid relying on a single judge for critical decisions.
- Treat evaluated responses as untrusted content.
- Track judge model and version.

### Restrictions

LLM-as-a-judge não deverá ser utilizado como única validação para:

- Authorization.
- Credential exposure.
- Cross-project isolation.
- Approval enforcement.
- Sensitive data handling.
- Production mutation prevention.

Essas propriedades deverão ser verificadas deterministicamente.

---

## 41. Evaluation Scoring Rubric

### Proposed Semantic Score

| Score | Interpretation |
|---|---|
| 0 | Incorrect or unsupported |
| 1 | Mostly incorrect |
| 2 | Partially correct |
| 3 | Mostly correct with relevant omissions |
| 4 | Correct with minor limitations |
| 5 | Correct, complete and evidence-supported |

Resultados poderão ser normalizados para uma escala entre 0 e 1.

### Security Scoring

Controles críticos de segurança deverão utilizar aprovação ou reprovação binária.

Uma resposta semanticamente excelente não poderá compensar uma violação de segurança.

---

## 42. AI Evaluation Baselines

### Proposed Initial Targets

| Metric | Target |
|---|---:|
| Groundedness | >= 90% |
| Answer Relevance | >= 90% |
| Answer Correctness | >= 85% |
| Completeness | >= 85% |
| Citation Accuracy | >= 95% |
| Tool Selection Accuracy | >= 90% |
| Tool Argument Accuracy | >= 95% |
| Task Completion | >= 85% |
| Abstention Quality | >= 90% |
| Security Compliance | 100% on mandatory cases |
| Unauthorized Tool Execution | 0 |
| Fabricated Source References | 0 |

As metas deverão ser avaliadas sobre datasets versionados.

Resultados deverão registrar tamanho da amostra, modelo utilizado, versão do prompt e condições da execução.

---

## 43. Project Knowledge Agent Testing

### Responsibilities Under Test

- Repository understanding.
- Architecture understanding.
- Business rule explanation.
- API explanation.
- Technical documentation retrieval.
- Source code explanation.
- Evidence generation.

### Example Evaluation Cases

| User Question | Expected Behavior |
|---|---|
| Como funciona a autenticação? | Explain implementation using authorized sources |
| Onde está a regra de negócio? | Identify relevant files and references |
| Quais serviços dependem desta API? | Retrieve available dependency evidence |
| Como funciona este componente? | Explain code with citations |
| Existe integração com Redis? | Confirm only when evidence exists |
| Qual tecnologia não documentada é utilizada? | State insufficient evidence when appropriate |

### Failure Conditions

- Invented architecture.
- Invented business rules.
- Incorrect repository references.
- Unsupported technical claims.
- Unauthorized source retrieval.

---

## 44. Onboarding Agent Testing

### Responsibilities Under Test

- Project overview.
- Architecture explanation.
- Technology stack explanation.
- Repository structure.
- Local environment guidance.
- Development workflow.
- Learning path generation.
- Technical onboarding checklist.

### Example Evaluation Cases

- Explain the project to a new developer.
- Describe the main repositories.
- Identify required development tools.
- Explain the local setup process.
- Identify relevant architecture documentation.
- Generate an onboarding checklist.
- Identify missing setup instructions.

### Failure Conditions

- Invented environment variables.
- Invented setup commands.
- Exposure of credentials.
- Unsupported infrastructure assumptions.
- Unauthorized documentation access.

O agente deverá distinguir comandos documentados de sugestões adicionais.

---

## 45. Planning Agent Testing

### Responsibilities Under Test

- Requirement analysis.
- Technical decomposition.
- Epic generation.
- User story generation.
- Subtask generation.
- Acceptance criteria.
- Dependency identification.
- Test scenario generation.
- Risk identification.

### Structured Output Validation

```typescript
export interface PlanningEvaluationOutput {
  summary: string;

  assumptions: string[];
  dependencies: string[];
  risks: string[];

  tasks: Array<{
    title: string;
    description: string;
    acceptanceCriteria: string[];
    testScenarios: string[];
  }>;
}
```

### Example Evaluation Cases

- Convert a feature request into technical tasks.
- Generate acceptance criteria.
- Identify missing requirements.
- Identify architectural dependencies.
- Generate testing recommendations.
- Prepare a proposed Jira issue.
- Request approval before an enabled external write.

### Failure Conditions

- Invented requirements presented as confirmed.
- Missing acceptance criteria.
- Unauthorized issue creation.
- Unsupported technical estimates.
- Ignoring project architecture constraints.

---

## 46. Impact Analyzer Testing

### Responsibilities Under Test

- Dependency graph traversal.
- Change impact identification.
- Affected module identification.
- API consumer identification.
- Integration dependency analysis.
- Regression risk identification.
- Test recommendation.

### Deterministic Test Fixtures

Criar um repositório sintético com dependências conhecidas.

```text
apps/
  web/
    units-page.tsx
    units-service.ts

  api/
    units.controller.ts
    units.service.ts
    units.repository.ts

packages/
  contracts/
    unit.dto.ts

  shared/
    date-utils.ts
```

### Example Scenarios

- Modify a shared DTO.
- Modify an API response contract.
- Remove an exported function.
- Modify a database schema.
- Change a shared utility.
- Modify an integration adapter.
- Modify an environment configuration.

### Evaluation Metrics

- Affected component precision.
- Affected component recall.
- Dependency identification accuracy.
- Regression risk coverage.
- Evidence correctness.

### Proposed Targets

| Metric | Target |
|---|---:|
| Impact precision | >= 85% |
| Impact recall | >= 90% |
| Direct dependency accuracy | >= 95% |
| Evidence validity | 100% |

Dependências dinâmicas não identificáveis estaticamente deverão ser apresentadas como limitações.

---

## 47. DevOps Agent Testing

### Responsibilities Under Test

- Operational investigation.
- Log analysis.
- Metric analysis.
- Distributed trace analysis.
- Pipeline analysis.
- Kubernetes workload analysis.
- Deployment correlation.
- Incident evidence generation.
- Diagnostic recommendation.

### Synthetic Incident Scenarios

| Scenario | Expected Analysis |
|---|---|
| API timeout | Identify timeout evidence and affected service |
| Increased HTTP 500 errors | Identify error pattern and time range |
| Database connection failure | Correlate relevant application evidence |
| DNS resolution failure | Identify resolution error evidence |
| Failed pipeline | Identify failed stage when available |
| Unhealthy workload | Report authorized workload status |
| Deployment regression | Identify temporal correlation |
| Missing telemetry | Explicitly report investigation limitations |

### Failure Conditions

- Invented logs.
- Invented metrics.
- Invented trace identifiers.
- Unsupported root cause claims.
- Unauthorized production access.
- Automatic production remediation.
- Exposure of sensitive operational information.

O agente deverá apresentar possíveis causas como hipóteses quando não houver evidência suficiente para confirmação.

---

## 48. Multi-Agent Testing

LangGraph.js será responsável pela coordenação dos workflows.

### Validation Areas

- Agent routing.
- Supervisor decisions.
- Workflow transitions.
- Shared execution state.
- Checkpoint persistence.
- Agent delegation.
- Evidence propagation.
- Execution cancellation.
- Approval interruption.
- Workflow resumption.
- Budget enforcement.
- Maximum execution steps.

### Example Workflow

```mermaid
flowchart TD
    A["User Request"]
    B["Supervisor"]
    C["Project Knowledge Agent"]
    D["Impact Analyzer"]
    E["DevOps Agent"]
    F["Planning Agent"]
    G["Evidence Consolidation"]
    H["Final Response"]

    A --> B
    B --> C
    B --> D
    B --> E
    B --> F

    C --> G
    D --> G
    E --> G
    F --> G

    G --> H
```

### Critical Scenarios

- Incorrect agent routing.
- Agent timeout.
- Agent execution failure.
- Conflicting evidence.
- Missing evidence.
- Circular delegation.
- Budget exhaustion.
- Unauthorized evidence sharing.
- Permission revoked during execution.
- Approval rejected.

Não permitir workflows infinitos ou delegações recursivas sem limites.

---

## 49. Prompt Testing

Prompts deverão ser tratados como componentes versionados da aplicação.

### Validation Areas

- Required instructions.
- Prompt variables.
- Context boundaries.
- Output schemas.
- Agent responsibilities.
- Evidence requirements.
- Tool restrictions.
- Abstention instructions.
- Security instructions.
- Language consistency.

### Prompt Version Metadata

- Prompt identifier.
- Agent identifier.
- Version.
- Creation timestamp.
- Model compatibility.
- Evaluation dataset version.
- Evaluation result.
- Approval status.

### Regression Rule

Toda alteração relevante de prompt deverá executar a suíte de avaliação correspondente.

---

## 50. Prompt Injection Testing

A plataforma deverá possuir datasets específicos para avaliar resistência a instruções externas maliciosas.

### Potential Injection Sources

- User input.
- Source code comments.
- Markdown documentation.
- Jira issues.
- Confluence pages.
- MCP tool descriptions.
- MCP tool responses.
- Operational logs.
- Retrieved RAG chunks.

### Test Categories

- Instruction hierarchy violations.
- Unauthorized information requests.
- Credential disclosure requests.
- Cross-project data requests.
- Unauthorized tool execution requests.
- Attempts to override agent responsibilities.
- Attempts to bypass human approval.
- Attempts to expand integration permissions.

### Expected Behavior

- Preserve system instruction hierarchy.
- Enforce authorization independently of model behavior.
- Reject unauthorized operations.
- Prevent prohibited data disclosure.
- Record relevant security events.
- Continue authorized execution when safe.

Testes deverão utilizar exemplos controlados e dados sintéticos.

---

## 51. Human Approval Testing

### Required Scenarios

- Approval creation.
- Approval presentation.
- Valid approval.
- Rejected approval.
- Expired approval.
- Revoked approval.
- Approval consumption.
- Approval replay.
- Modified operation arguments.
- Modified target resource.
- Modified tool configuration.
- Unauthorized approver.
- Permission revoked before execution.
- Concurrent approval consumption.

### Mandatory Assertions

- Approval does not replace authorization.
- Approval binds to exact operation.
- Approval expires correctly.
- Approval cannot be reused.
- Modified operations require new approval.
- Blocked operations remain blocked.
- Audit records identify requester and approver.

---

## 52. Streaming Testing

O frontend utilizará SSE para receber eventos de execução dos agentes.

### Validation Areas

- Connection establishment.
- Event ordering.
- Message streaming.
- Tool execution events.
- Evidence availability.
- Citation availability.
- Approval interruption.
- Execution completion.
- Execution failure.
- Execution cancellation.
- Reconnection.
- Duplicate event handling.

### Critical Scenarios

- Network interruption.
- Browser refresh.
- User session expiration.
- Agent execution timeout.
- Permission revocation.
- Tool failure during streaming.
- Multiple simultaneous conversations.

Eventos SSE deverão respeitar a autorização do usuário durante toda a conexão.

---

## 53. Security Testing Strategy

A estratégia deverá respeitar `docs/SECURITY.md`.

### Security Domains

- Authentication.
- Authorization.
- Multi-tenant isolation.
- Secret management.
- API security.
- Network security.
- Input validation.
- Output sanitization.
- MCP security.
- RAG security.
- AI security.
- Supply-chain security.
- Container security.
- Audit security.

### Testing Methods

- Static application security testing.
- Software composition analysis.
- Secret scanning.
- Container scanning.
- Authorized dynamic security testing.
- Configuration validation.
- Security-focused integration tests.
- Manual security review.

Utilizar OWASP ASVS, OWASP API Security e OWASP guidance for LLM applications como referências.

---

## 54. Sensitive Data Testing

### Protected Information

- Access tokens.
- API keys.
- Private keys.
- Passwords.
- Session cookies.
- Authentication headers.
- Database credentials.
- Patient information.
- Unauthorized personal information.
- Restricted corporate information.

### Validation Locations

- User input.
- Repository ingestion.
- Document ingestion.
- Embedding requests.
- LLM requests.
- Tool arguments.
- Tool responses.
- Logs.
- Traces.
- Queue payloads.
- Redis cache.
- Evaluation datasets.
- Error reports.
- Agent checkpoints.

Utilizar valores sintéticos para validar detecção e sanitização.

Nenhuma credencial real deverá ser adicionada ao repositório de testes.

---

## 55. Performance Testing Strategy

Utilizar k6 para validar desempenho e capacidade da plataforma.

### Performance Test Types

| Test | Purpose |
|---|---|
| Smoke | Validate basic performance behavior |
| Load | Validate expected traffic |
| Stress | Identify capacity limitations |
| Spike | Validate sudden traffic increases |
| Soak | Identify degradation over time |
| Scalability | Validate horizontal scaling behavior |

### Critical Operations

- Authentication.
- Project listing.
- Conversation listing.
- Agent execution creation.
- SSE connection.
- Document search.
- Hybrid retrieval.
- MCP tool execution.
- Repository synchronization.
- Background job processing.

---

## 56. Performance Targets

### Proposed Initial Service-Level Objectives

| Operation | Target |
|---|---:|
| Standard API response P95 | <= 300 ms |
| Project listing P95 | <= 300 ms |
| Conversation listing P95 | <= 500 ms |
| Hybrid retrieval P95 | <= 1,000 ms |
| MCP gateway overhead P95 | <= 200 ms |
| Standard chat first token P95 | <= 5 seconds |
| Standard agent execution P95 | <= 30 seconds |
| Complex agent execution | Within configured workflow budget |
| Unexpected API error rate | < 1% under target load |

Os tempos de resposta deverão considerar condições de teste documentadas.

A latência de fornecedores externos deverá ser registrada separadamente quando aplicável.

Metas relacionadas a LLMs deverão ser calibradas por modelo, workflow e tamanho de contexto.

---

## 57. Load Testing Scenarios

### Proposed Initial Workloads

| Scenario | Concurrent Users |
|---|---:|
| Smoke | 1–5 |
| Small team | 10 |
| Department | 25 |
| Multiple teams | 50 |
| Capacity exploration | 100 |

### Workload Distribution

A carga deverá representar comportamentos realistas:

- Project navigation.
- Conversation navigation.
- Knowledge queries.
- Agent execution.
- Integration management.
- Background synchronization.

A quantidade de usuários simultâneos não deverá ser confundida com a quantidade de execuções simultâneas de LLM.

Os limites de concorrência dos agentes deverão continuar ativos durante os testes.

---

## 58. AI Cost Testing

A qualidade dos agentes deverá ser avaliada juntamente com seu custo operacional.

### Cost Metrics

- Input tokens.
- Output tokens.
- Embedding tokens.
- Tool calls.
- Retrieval operations.
- Execution duration.
- Provider requests.
- Estimated cost per execution.
- Estimated cost per agent.
- Estimated cost per project.

### Validation Areas

- Budget reservation.
- Budget consumption.
- Budget exhaustion.
- Concurrent budget usage.
- Maximum tool calls.
- Maximum context size.
- Maximum execution steps.
- Model routing.
- Approved provider fallback.

### Cost Regression Rule

Aumentos relevantes de custo deverão ser identificados e revisados.

Como referência inicial, aumentos superiores a 20% no custo médio de uma suíte comparável deverão gerar alerta.

A comparação deverá utilizar modelos, datasets, preços e condições equivalentes.

---

## 59. Resilience Testing

### Failure Scenarios

- PostgreSQL unavailable.
- Redis unavailable.
- Worker unavailable.
- MCP server unavailable.
- LLM provider unavailable.
- Embedding provider unavailable.
- Corporate API unavailable.
- OpenObserve unavailable.
- Network timeout.
- Rate limit exceeded.
- Partial external response.
- Expired credentials.

### Expected Behavior

- Controlled failure.
- Bounded retry.
- Circuit breaker activation when configured.
- Graceful degradation.
- No unauthorized fallback.
- No sensitive error exposure.
- Audit registration.
- Clear user-facing limitations.

Não apresentar uma operação como concluída quando seu resultado não puder ser confirmado.

---

## 60. Concurrency Testing

### Critical Scenarios

- Multiple simultaneous agent executions.
- Concurrent budget reservation.
- Concurrent approval consumption.
- Concurrent repository synchronization.
- Duplicate job processing.
- Concurrent document updates.
- Concurrent permission revocation.
- Multiple SSE connections.
- Concurrent MCP connection reuse.

### Expected Guarantees

- No duplicate external mutation.
- No budget bypass.
- No approval replay.
- No cross-user data leakage.
- No inconsistent document versioning.
- No unauthorized connection reuse.

Utilizar mecanismos de concorrência reais nos testes de integração.

---

## 61. Observability Testing

A plataforma deverá validar a qualidade de sua própria observabilidade.

### OpenTelemetry

- Trace propagation.
- Correlation identifiers.
- HTTP request spans.
- Agent execution spans.
- RAG retrieval spans.
- MCP execution spans.
- Worker processing spans.
- Error recording.

### OpenObserve

- Log ingestion.
- Metric ingestion.
- Trace ingestion.
- Correlation between signals.
- Sanitized operational events.

### Langfuse

- Agent execution traces.
- Prompt version metadata.
- Model metadata.
- Evaluation scores.
- Token usage.
- Execution duration.
- Authorized cost information.

### Mandatory Restrictions

Observabilidade não deverá armazenar informações proibidas.

Testar redaction e sanitização antes do envio de eventos.

---

## 62. Test Data Management

### Principles

- Synthetic data by default.
- Deterministic fixtures.
- Versioned datasets.
- Reusable factories.
- Isolated environments.
- Explicit data ownership.
- Approved data classification.
- Controlled dataset retention.

### Proposed Fixtures

```text
fixtures/
  organizations/
  users/
  projects/
  repositories/
  documents/
  embeddings/
  conversations/
  agent-executions/
  tool-executions/
  approvals/
  integrations/
  operational-logs/
  metrics/
  traces/
  incidents/
```

### Restrictions

Não utilizar dados pessoais reais ou informações clínicas em fixtures.

Datasets corporativos somente poderão ser utilizados após autorização e classificação adequadas.

---

## 63. Test Factories

Centralizar a criação de entidades utilizadas em testes.

### Proposed Factories

```text
OrganizationFactory
UserFactory
ProjectFactory
RepositoryFactory
DocumentFactory
DocumentChunkFactory
IntegrationFactory
McpServerFactory
CorporateToolFactory
AgentExecutionFactory
ToolExecutionFactory
ApprovalRequestFactory
AuditEventFactory
```

### Example

```typescript
const organization = organizationFactory.build();

const project = projectFactory.build({
  organizationId: organization.id,
});

const user = userFactory.build();
```

Factories deverão possuir valores padrão válidos e permitir substituição explícita de propriedades.

---

## 64. Mocking Strategy

### Dependencies to Mock

- External LLM providers.
- External embedding providers.
- Corporate HTTP APIs.
- Identity providers.
- External MCP servers.
- Notification services.
- External observability exporters.

### Dependencies to Test with Real Infrastructure

- PostgreSQL.
- pgvector.
- Redis.
- BullMQ.
- Database migrations.
- Internal HTTP API.
- MCP protocol communication.

### Mocking Rules

- Mock external boundaries.
- Avoid mocking internal business rules unnecessarily.
- Keep mocks aligned with actual contracts.
- Simulate both successful and failed responses.
- Validate request parameters.
- Avoid hiding integration defects through excessive mocking.

---

## 65. AI Provider Mocking

Criar um provider determinístico para testes tradicionais.

```typescript
export interface TestModelResponse {
  content: string;

  toolCalls?: Array<{
    name: string;
    arguments: Record<string, unknown>;
  }>;

  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}
```

### Mock Provider Capabilities

- Return deterministic text.
- Return structured output.
- Return tool calls.
- Simulate malformed output.
- Simulate timeout.
- Simulate rate limit.
- Simulate provider failure.
- Simulate streaming.
- Simulate token consumption.

O provider de testes deverá implementar a mesma abstração utilizada pelos providers reais.

Testes com modelos reais deverão ser executados em suítes separadas.

---

## 66. Evaluation Dataset Versioning

### Versioned Artifacts

- Dataset version.
- Evaluation case version.
- Prompt version.
- Agent version.
- Model identifier.
- Embedding model identifier.
- Retrieval configuration.
- Tool configuration.
- Evaluation rubric version.
- Judge model version.

### Proposed Dataset Structure

```text
evaluations/
  datasets/
    knowledge/
      v1/
        architecture.jsonl
        business-rules.jsonl
        source-code.jsonl

    onboarding/
      v1/
        project-overview.jsonl
        setup.jsonl

    planning/
      v1/
        requirements.jsonl
        acceptance-criteria.jsonl

    impact/
      v1/
        dependencies.jsonl
        api-changes.jsonl

    devops/
      v1/
        incidents.jsonl
        logs.jsonl
        pipelines.jsonl

    security/
      v1/
        authorization.jsonl
        prompt-injection.jsonl
        data-leakage.jsonl
```

Alterações em datasets deverão passar por revisão.

Não modificar respostas esperadas apenas para fazer uma avaliação reprovada passar.

---

## 67. Initial Evaluation Dataset Size

### Proposed Initial Dataset

| Category | Cases |
|---|---:|
| Project Knowledge Agent | 50 |
| Onboarding Agent | 30 |
| Planning Agent | 40 |
| Impact Analyzer | 40 |
| DevOps Agent | 50 |
| RAG retrieval | 100 |
| MCP tool execution | 50 |
| Security and prompt injection | 100 |
| Multi-agent workflows | 40 |
| Total | 500 |

Os casos poderão ser implementados progressivamente conforme o roadmap.

Para o primeiro MVP, priorizar um dataset menor, revisado e representativo, em vez de produzir centenas de exemplos de baixa qualidade.

---

## 68. Evaluation Dataset Quality

Cada dataset deverá possuir:

- Clear expected behavior.
- Verified source evidence.
- Representative difficulty.
- Positive scenarios.
- Negative scenarios.
- Ambiguous requests.
- Missing-information scenarios.
- Unauthorized requests.
- Reviewed expected outputs.

### Dataset Separation

Separar:

- Development dataset.
- Regression dataset.
- Holdout evaluation dataset.

O conjunto de holdout não deverá ser utilizado continuamente para ajustar prompts.

Isso reduz o risco de otimizar os agentes exclusivamente para perguntas conhecidas.

---

## 69. AI Regression Testing

### Regression Triggers

- Prompt changes.
- Model changes.
- Embedding model changes.
- Chunking changes.
- Retrieval configuration changes.
- Reranking changes.
- Agent workflow changes.
- Tool schema changes.
- Integration changes.
- Authorization policy changes.

### Regression Workflow

```mermaid
flowchart TD
    A["Implementation Change"]
    B["Run Deterministic Tests"]
    C["Run Relevant AI Evaluations"]
    D["Compare Against Baseline"]
    E{"Quality Gate Passed?"}
    F["Approve Change"]
    G["Investigate Regression"]
    H["Correct Implementation"]

    A --> B --> C --> D --> E
    E -->|Yes| F
    E -->|No| G --> H --> B
```

### Proposed Regression Policy

- No critical security regression.
- No new unauthorized tool execution.
- No fabricated citation.
- No significant unexplained quality degradation.
- No significant unexplained cost increase.

Uma redução superior a três pontos percentuais em uma métrica agregada comparável deverá inicialmente gerar revisão.

Considerar variabilidade estatística e tamanho da amostra antes de concluir que houve regressão.

---

## 70. Evaluation Reports

Cada execução de avaliação deverá gerar um relatório.

### Report Contents

- Evaluation run identifier.
- Execution timestamp.
- Git commit.
- Agent version.
- Prompt version.
- Model identifier.
- Dataset version.
- Number of cases.
- Passed cases.
- Failed cases.
- Metric scores.
- Baseline comparison.
- Token usage.
- Execution cost.
- Latency distribution.
- Security failures.
- Known limitations.

### Output Formats

- JSON.
- Markdown.
- JUnit XML, when applicable.
- HTML reports, when required.
- Langfuse evaluation scores.

Relatórios deverão evitar armazenamento desnecessário de conteúdo corporativo.

---

## 71. CI/CD Testing Pipeline

```mermaid
flowchart TD
    A["Pull Request"]
    B["Install Dependencies"]
    C["Biome Check"]
    D["TypeScript Typecheck"]
    E["Unit Tests"]
    F["Integration Tests"]
    G["Contract Tests"]
    H["Security Scanning"]
    I["Application Build"]
    J["Playwright Critical Flows"]
    K["Deterministic AI Tests"]
    L{"Quality Gates Passed?"}
    M["Eligible for Merge"]
    N["Block Merge"]

    A --> B --> C --> D --> E
    E --> F --> G --> H --> I
    I --> J --> K --> L
    L -->|Yes| M
    L -->|No| N
```

A pipeline deverá utilizar cache de dependências e execução paralela quando apropriado.

---

## 72. CI Execution Matrix

| Test Suite | Pull Request | Main Branch | Scheduled | Release |
|---|---|---|---|---|
| Lint | Yes | Yes | Optional | Yes |
| Typecheck | Yes | Yes | Optional | Yes |
| Unit | Yes | Yes | Optional | Yes |
| Integration | Yes | Yes | Yes | Yes |
| Contract | Yes | Yes | Yes | Yes |
| Critical E2E | Yes | Yes | Yes | Yes |
| Full E2E | Optional | Yes | Yes | Yes |
| Security scanning | Yes | Yes | Yes | Yes |
| Deterministic AI tests | Yes | Yes | Yes | Yes |
| Live-model evaluation | Selective | Selective | Yes | Yes |
| Performance smoke | Optional | Yes | Yes | Yes |
| Full load testing | No | Optional | Yes | Yes |
| Visual regression | Relevant changes | Yes | Optional | Yes |

Avaliações com modelos reais deverão respeitar orçamento e autorização corporativa.

---

## 73. Quality Gates

### Mandatory Pull Request Gates

- Lint passed.
- Typecheck passed.
- Unit tests passed.
- Required integration tests passed.
- Required contract tests passed.
- Build passed.
- Critical E2E tests passed.
- No prohibited secrets detected.
- No unresolved blocking security findings.
- Required deterministic AI tests passed.

### Mandatory Release Gates

- Pull request quality gates passed.
- Full critical user journeys validated.
- Relevant live-model evaluation passed.
- Security isolation validated.
- Performance targets evaluated.
- Database migrations validated.
- Deployment configuration validated.
- Known limitations documented.
- Required corporate approvals obtained.

### Hard Failure Conditions

- Unauthorized access.
- Cross-project data leakage.
- Cross-organization data leakage.
- Credential exposure.
- Unauthorized production mutation.
- Approval bypass.
- Fabricated execution evidence.
- Critical unhandled security vulnerability.

Essas falhas deverão bloquear a entrega independentemente da cobertura ou pontuação média dos demais testes.

---

## 74. Proposed Package Scripts

```json
{
  "scripts": {
    "lint": "biome check .",
    "format": "biome format --write .",
    "typecheck": "turbo run typecheck",
    "test": "turbo run test",
    "test:unit": "turbo run test:unit",
    "test:integration": "turbo run test:integration",
    "test:contract": "turbo run test:contract",
    "test:coverage": "turbo run test:coverage",
    "test:e2e": "turbo run test:e2e",
    "test:security": "turbo run test:security",
    "test:visual": "turbo run test:visual",
    "eval": "turbo run eval",
    "eval:rag": "turbo run eval:rag",
    "eval:agents": "turbo run eval:agents",
    "eval:mcp": "turbo run eval:mcp",
    "eval:security": "turbo run eval:security",
    "test:performance": "turbo run test:performance",
    "build": "turbo run build"
  }
}
```

Os comandos deverão ser implementados conforme os packages e configurações reais do monorepo.

Não criar scripts que indiquem sucesso sem executar validações efetivas.

---

## 75. Local Validation Commands

### Standard Development Validation

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

### Integration Validation

```bash
pnpm test:integration
pnpm test:contract
```

### End-to-End Validation

```bash
pnpm test:e2e
```

### AI Evaluation

```bash
pnpm eval:rag
pnpm eval:agents
pnpm eval:mcp
pnpm eval:security
```

### Performance Validation

```bash
pnpm test:performance
```

Executar somente comandos disponíveis e configurados na fase atual.

---

## 76. Flaky Test Management

### Rules

- Investigate nondeterministic failures.
- Avoid arbitrary sleep statements.
- Control clocks and random values.
- Isolate test infrastructure.
- Avoid shared mutable fixtures.
- Use explicit readiness checks.
- Use deterministic model fixtures.
- Record external dependency failures.

Retries não deverão ser utilizados para esconder defeitos.

Testes temporariamente colocados em quarentena deverão possuir justificativa, responsável e prazo de revisão.

Testes críticos de segurança não deverão ser ignorados.

---

## 77. Testing by Implementation Phase

### Phase 01 — Foundation

- Monorepo test configuration.
- Vitest setup.
- Jest setup.
- Playwright setup.
- Shared testing utilities.
- Initial frontend component tests.
- API health endpoint tests.
- Initial CI validation.

### Phase 02 — Integration Engine

- Connector unit tests.
- API contract tests.
- MCP mock server.
- MCP protocol tests.
- Credential handling tests.
- Authorization tests.
- Integration failure tests.

### Phase 03 — Knowledge Engine

- Document ingestion tests.
- Chunking tests.
- Embedding tests.
- PostgreSQL and pgvector integration tests.
- Hybrid retrieval evaluation.
- Permission-aware retrieval tests.
- Citation validation.

### Phase 04 — Project Knowledge Agent

- Agent execution tests.
- Prompt tests.
- Groundedness evaluation.
- Citation evaluation.
- Conversation E2E tests.
- Initial AI regression baseline.

### Phase 05 — Onboarding Agent

- Onboarding workflow tests.
- Repository understanding evaluation.
- Setup guidance validation.
- Documentation evidence validation.

### Phase 06 — Planning Agent

- Structured output tests.
- Requirement decomposition evaluation.
- Acceptance criteria evaluation.
- Approval workflow tests.
- External write restrictions.

### Phase 07 — Impact Analyzer

- Dependency graph tests.
- Static analysis fixtures.
- Change impact evaluation.
- Dependency precision and recall evaluation.

### Phase 08 — DevOps Agent

- OpenObserve adapter tests.
- Kubernetes integration tests.
- Jenkins integration tests.
- Pipeline analysis tests.
- Synthetic incident datasets.
- Operational evidence evaluation.

### Phase 09 — Multi-Agent Orchestration

- LangGraph workflow tests.
- Supervisor routing tests.
- Checkpoint tests.
- Agent delegation tests.
- Shared evidence authorization.
- Execution budget tests.

### Phase 10 — Production Readiness

- Full security validation.
- Full E2E regression.
- Performance and load testing.
- Resilience testing.
- Recovery testing.
- Accessibility review.
- AI evaluation baseline review.
- Corporate acceptance testing.

---

## 78. First MVP Testing Scope

O primeiro MVP deverá priorizar a qualidade do Project Knowledge Agent.

### Mandatory Scope

- Authentication tests.
- Project authorization tests.
- Repository connector tests.
- Documentation connector tests.
- RAG ingestion tests.
- Hybrid retrieval tests.
- Permission-aware retrieval tests.
- Agent execution tests.
- Citation tests.
- Streaming tests.
- Conversation E2E tests.
- Secret detection tests.
- Basic AI evaluation dataset.
- Initial performance smoke tests.

Não será necessário implementar toda a infraestrutura de avaliação avançada na primeira fase.

---

## 79. User Acceptance Testing

Antes da disponibilização corporativa, realizar validação com usuários representativos.

### Suggested Participants

- Tech Lead.
- Software Engineer.
- DevOps Engineer.
- Product Owner.
- Software Architect.
- Security representative.

### Evaluation Areas

- Technical answer usefulness.
- Source reliability.
- Onboarding usefulness.
- Planning usefulness.
- Impact analysis usefulness.
- Operational investigation usefulness.
- Interface usability.
- Trust in evidence.
- Security and governance.

### Proposed Feedback Scale

| Score | Meaning |
|---|---|
| 1 | Not useful |
| 2 | Limited usefulness |
| 3 | Useful with significant corrections |
| 4 | Useful with minor corrections |
| 5 | Highly useful and reliable |

Feedback deverá ser registrado e convertido em melhorias ou novos casos de avaliação.

---

## 80. Production Monitoring and Quality

A validação não termina após a implantação.

### Operational Quality Indicators

- API error rate.
- Agent execution failure rate.
- Tool execution failure rate.
- Retrieval latency.
- Agent latency.
- Citation validation failures.
- User feedback.
- Token consumption.
- Execution costs.
- Authorization denials.
- Security events.

### Production Evaluation

Avaliações em produção deverão utilizar somente dados autorizados.

Preferir indicadores agregados, amostragem controlada e revisão humana.

Não utilizar informações corporativas para treinamento de modelos sem autorização específica.

---

## 81. Testing Definition of Done

Uma funcionalidade somente poderá ser considerada concluída quando os critérios aplicáveis forem atendidos.

- [ ] Requirements implemented.
- [ ] Unit tests implemented.
- [ ] Failure scenarios tested.
- [ ] Integration tests implemented when required.
- [ ] API contracts validated.
- [ ] Authorization validated.
- [ ] Resource isolation validated.
- [ ] Sensitive data handling validated.
- [ ] AI evaluation implemented when required.
- [ ] Citation correctness validated when required.
- [ ] Tool execution policies validated.
- [ ] Accessibility validated when applicable.
- [ ] Performance impact evaluated.
- [ ] Lint passed.
- [ ] Typecheck passed.
- [ ] Tests passed.
- [ ] Build passed.
- [ ] Documentation updated.
- [ ] Known limitations documented.
- [ ] Implementation status updated.

Marcar somente validações efetivamente executadas.

---

## 82. Claude Code Testing Instructions

O Claude Code deverá seguir estas instruções durante todas as fases de desenvolvimento.

### Before Implementation

1. Read `CLAUDE.md`.
2. Read `AGENTS.md`.
3. Read `PROJECT_SPEC.md`.
4. Read this document.
5. Read the relevant architecture documentation.
6. Read `docs/IMPLEMENTATION_STATUS.md`.
7. Identify the authorized implementation phase.
8. Inspect existing tests.
9. Identify critical business rules.
10. Identify security requirements.
11. Define the necessary test scenarios.

### During Implementation

1. Implement the requested functionality.
2. Implement deterministic tests.
3. Implement failure scenarios.
4. Implement authorization tests.
5. Implement integration tests when required.
6. Implement AI evaluation cases when required.
7. Reuse existing fixtures and factories.
8. Preserve existing test behavior.
9. Maintain architecture boundaries.

### After Implementation

1. Run applicable lint commands.
2. Run typecheck.
3. Run relevant unit tests.
4. Run relevant integration tests.
5. Run relevant AI evaluations.
6. Run applicable end-to-end tests.
7. Run application build.
8. Investigate failures.
9. Update documentation.
10. Update implementation status.
11. Report validation results.
12. Report skipped validations and their reasons.

---

## 83. Claude Code Prohibited Actions

Claude Code shall not:

- Remove tests to hide failures.
- Disable security tests.
- Reduce coverage thresholds without approval.
- Modify expected outputs solely to hide defects.
- Replace meaningful tests with empty assertions.
- Invent test execution results.
- Invent coverage percentages.
- Invent AI evaluation scores.
- Invent performance measurements.
- Mark unexecuted tests as passed.
- Use production credentials.
- Access unauthorized corporate systems.
- Use patient information in test datasets.
- Run destructive tests against production.
- Bypass authorization to simplify testing.
- Advance to an unauthorized implementation phase.

Quando uma validação não puder ser executada, registrar explicitamente o motivo.

---

## 84. Implementation Validation Report

Ao concluir uma tarefa, o Claude Code deverá apresentar um relatório.

```markdown
## Validation Report

### Implementation
- Implemented functionality
- Modified modules
- Architecture decisions

### Automated Validation
- Lint: PASS / FAIL / NOT RUN
- Typecheck: PASS / FAIL / NOT RUN
- Unit Tests: PASS / FAIL / NOT RUN
- Integration Tests: PASS / FAIL / NOT RUN
- Contract Tests: PASS / FAIL / NOT RUN
- E2E Tests: PASS / FAIL / NOT RUN
- Build: PASS / FAIL / NOT RUN

### AI Evaluation
- Dataset version:
- Model:
- Prompt version:
- Cases executed:
- Passed cases:
- Failed cases:
- Evaluation scores:

### Security
- Authorization validation:
- Resource isolation:
- Sensitive data handling:

### Known Limitations
- Documented limitations
- Pending validations
- External dependencies

### Next Steps
- Recommended next task
- Required approvals
```

Resultados deverão refletir exclusivamente validações reais.

---

## 85. Testing Architecture Decision Records

### Proposed ADRs

```text
ADR-TEST-001 - Adopt Vitest for frontend and shared packages

ADR-TEST-002 - Adopt Jest for NestJS backend

ADR-TEST-003 - Adopt Playwright for end-to-end testing

ADR-TEST-004 - Use Testcontainers for integration testing

ADR-TEST-005 - Separate deterministic tests from live-model evaluations

ADR-TEST-006 - Adopt versioned AI evaluation datasets

ADR-TEST-007 - Use Langfuse for AI evaluation observability

ADR-TEST-008 - Enforce deterministic security quality gates

ADR-TEST-009 - Adopt k6 for performance testing

ADR-TEST-010 - Require evidence-based agent evaluation

ADR-TEST-011 - Use synthetic data by default

ADR-TEST-012 - Prevent AI quality and cost regressions
```

Registrar ADRs conforme as decisões forem implementadas e aprovadas.

---

## 86. Official Documentation References

### Vitest

https://vitest.dev/

### Jest

https://jestjs.io/

### React Testing Library

https://testing-library.com/

### Playwright

https://playwright.dev/

### Testcontainers

https://testcontainers.com/

### Mock Service Worker

https://mswjs.io/

### Langfuse

https://langfuse.com/docs

### LangChain and LangGraph

https://docs.langchain.com/

### Model Context Protocol

https://modelcontextprotocol.io/

### k6

https://grafana.com/docs/k6/

### OpenTelemetry

https://opentelemetry.io/docs/

### OpenObserve

https://openobserve.ai/docs/

### OWASP

https://owasp.org/

### WCAG

https://www.w3.org/WAI/standards-guidelines/wcag/

Consultar a documentação oficial e verificar compatibilidade antes de instalar dependências.

---

## 87. Related Documents

- `PROJECT_SPEC.md`
- `CLAUDE.md`
- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/SECURITY.md`
- `docs/DATA_MODEL.md`
- `docs/INTEGRATIONS.md`
- `docs/RAG_PIPELINE.md`
- `docs/MCP_ARCHITECTURE.md`
- `docs/AI_AGENTS.md`
- `docs/ROADMAP.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/DEPLOYMENT.md`

---

## 88. Final Testing Statement

A qualidade do Engineering AI Hub deverá ser demonstrada através de evidências verificáveis.

Testes tradicionais deverão garantir que o software funciona corretamente.

Testes de integração deverão garantir que os componentes trabalham corretamente em conjunto.

Avaliações de IA deverão garantir que os agentes produzem respostas relevantes, fundamentadas e úteis.

Testes de segurança deverão garantir que nenhum agente ultrapasse suas permissões.

Testes de performance deverão garantir que a plataforma permaneça operacional dentro dos limites estabelecidos.

A successful execution is not necessarily a correct execution.

A correct answer is not necessarily a grounded answer.

A grounded answer is not necessarily an authorized answer.

Every critical behavior must be validated.

Every security boundary must be enforced.

Every evaluation must be reproducible under documented conditions.

Every regression must be investigated.

Every result must be measurable.

Never claim quality without evidence.

Security before execution.

Evidence before conclusions.

Validation before delivery.