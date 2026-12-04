# Engineering AI Hub — RAG Pipeline & Context Engineering

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | RAG Pipeline & Context Engineering |
| Version | 1.0.0 |
| Status | Proposed |
| Architecture | Hybrid RAG |
| Primary Language | TypeScript |
| AI Framework | LangChain.js |
| Agent Orchestration | LangGraph.js |
| Vector Database | PostgreSQL + pgvector |
| Full-text Search | PostgreSQL FTS |
| Background Processing | BullMQ |
| Cache | Redis |
| AI Observability | Langfuse |
| Application Observability | OpenTelemetry + OpenObserve |
| Development Agent | Claude Code |

---

## 2. Purpose

Este documento estabelece a arquitetura, os contratos, os processos e os requisitos necessários para implementação da camada de engenharia de contexto do Engineering AI Hub.

O Knowledge Engine será responsável por transformar informações corporativas autorizadas em conhecimento estruturado, pesquisável, versionado e rastreável.

O objetivo não é simplesmente conectar documentos a um LLM.

O objetivo é construir uma camada de inteligência contextual capaz de compreender:

- Arquitetura de software.
- Código-fonte.
- Regras de negócio.
- Dependências entre serviços.
- Contratos de APIs.
- Documentação técnica.
- Decisões arquiteturais.
- Histórico de alterações.
- Requisitos funcionais.
- Requisitos não funcionais.
- Contexto organizacional.
- Relacionamentos entre componentes.

Todas as respostas deverão respeitar as permissões dos usuários e as políticas corporativas.

---

## 3. Context Engineering Principles

Context Engineering é o processo de selecionar, organizar, recuperar e fornecer ao modelo as informações necessárias para executar uma tarefa corretamente.

### Core Principles

- Context over model size.
- Evidence over speculation.
- Retrieval over memorization.
- Security before retrieval.
- Quality over quantity.
- Relevant context over excessive context.
- Incremental synchronization.
- Explicit source attribution.
- Provider independence.
- Token efficiency.
- Reproducible evidence.
- Continuous evaluation.

O modelo não deverá receber todo o conhecimento disponível.

Deverá receber apenas o contexto autorizado e relevante para a execução atual.

---

## 4. RAG Objectives

### Functional Objectives

- Indexar repositórios autorizados.
- Indexar documentação técnica.
- Recuperar conhecimento por similaridade semântica.
- Recuperar conhecimento por correspondência textual.
- Localizar classes, funções e componentes.
- Localizar regras de negócio.
- Identificar contratos de APIs.
- Recuperar decisões arquiteturais.
- Relacionar informações de diferentes fontes.
- Fornecer citações verificáveis.
- Apoiar os cinco agentes da plataforma.

### Non-functional Objectives

- Baixa latência.
- Escalabilidade incremental.
- Controle de custos.
- Segurança.
- Isolamento entre projetos.
- Observabilidade.
- Alta relevância.
- Consistência de indexação.
- Rastreabilidade.
- Resiliência.

---

## 5. RAG Architecture Strategy

O Engineering AI Hub deverá implementar inicialmente uma arquitetura Hybrid RAG.

### Supported Retrieval Strategies

| Strategy | Purpose | Priority |
|---|---|---|
| Dense Retrieval | Similaridade semântica | P0 |
| Sparse Retrieval | Correspondência textual | P0 |
| Metadata Filtering | Restrição contextual | P0 |
| Hybrid Search | Combinação semântica e textual | P0 |
| Reciprocal Rank Fusion | Combinação de rankings | P0 |
| Reranking | Refinamento dos resultados | P1 |
| Query Expansion | Expansão contextual | P1 |
| Multi-query Retrieval | Perguntas complexas | P1 |
| Parent-child Retrieval | Recuperação hierárquica | P1 |
| Graph-enhanced Retrieval | Dependências e relacionamentos | P2 |
| Agentic RAG | Recuperação iterativa orientada por agentes | P2 |

Não implementar todas as estratégias simultaneamente.

O primeiro MVP deverá utilizar busca híbrida, filtros de autorização, montagem de contexto e citações.

---

## 6. High-Level Architecture

```mermaid
flowchart TB
    SOURCES["Corporate Knowledge Sources"]
    CONNECTORS["Integration Engine"]
    QUEUE["BullMQ Ingestion Queue"]

    EXTRACT["Content Extraction"]
    CLASSIFY["Classification and Sanitization"]
    PARSE["Structural Parsing"]
    CHUNK["Chunking Engine"]
    META["Metadata Enrichment"]
    EMBED["Embedding Service"]

    DB["PostgreSQL"]
    VECTOR["pgvector"]
    FTS["Full-text Search"]

    QUERY["User Query"]
    AUTH["Authorization Engine"]
    RETRIEVE["Hybrid Retriever"]
    FUSION["Rank Fusion"]
    RERANK["Optional Reranker"]
    CONTEXT["Context Builder"]
    AGENT["AI Agent"]
    ANSWER["Grounded Answer"]

    SOURCES --> CONNECTORS
    CONNECTORS --> QUEUE
    QUEUE --> EXTRACT
    EXTRACT --> CLASSIFY
    CLASSIFY --> PARSE
    PARSE --> CHUNK
    CHUNK --> META
    META --> EMBED

    META --> DB
    EMBED --> VECTOR
    CHUNK --> FTS

    QUERY --> AUTH
    AUTH --> RETRIEVE

    DB --> RETRIEVE
    VECTOR --> RETRIEVE
    FTS --> RETRIEVE

    RETRIEVE --> FUSION
    FUSION --> RERANK
    RERANK --> CONTEXT
    CONTEXT --> AGENT
    AGENT --> ANSWER
```

A arquitetura deverá separar claramente os processos de ingestão, armazenamento, recuperação e geração de respostas.

---

## 7. Technology Stack

| Layer | Technology |
|---|---|
| Backend | NestJS |
| Language | TypeScript |
| RAG Framework | LangChain.js |
| Agent Workflows | LangGraph.js |
| Relational Database | PostgreSQL |
| Vector Extension | pgvector |
| Keyword Search | PostgreSQL Full-text Search |
| ORM | Prisma |
| Vector Queries | Parameterized SQL |
| Background Jobs | BullMQ |
| Cache | Redis |
| Object Storage | S3 / MinIO, when required |
| Code Parsing | TypeScript Compiler API / Tree-sitter |
| Markdown Parsing | Unified / Remark |
| Runtime Validation | Zod |
| AI Observability | Langfuse |
| Distributed Tracing | OpenTelemetry |
| Operational Observability | OpenObserve |
| Logging | Pino |
| Testing | Jest / Vitest |

A utilização de consultas SQL específicas para pgvector deverá ser encapsulada em repositories especializados.

Validar a compatibilidade entre Prisma, PostgreSQL e pgvector antes da implementação.

---

## 8. Package Structure

```text
packages/knowledge-engine/
  src/
    core/
      contracts/
      types/
      errors/
      configuration/

    ingestion/
      pipeline/
      extraction/
      normalization/
      classification/
      sanitization/
      validation/

    parsers/
      source-code/
      typescript/
      javascript/
      markdown/
      json/
      yaml/
      openapi/
      html/
      documents/

    chunking/
      strategies/
      semantic/
      structural/
      recursive/
      parent-child/

    metadata/
      enrichment/
      classification/
      citations/

    embeddings/
      contracts/
      providers/
      registry/
      batching/
      caching/

    indexing/
      vector-index/
      full-text-index/
      incremental/
      versioning/

    retrieval/
      dense/
      sparse/
      hybrid/
      filters/
      fusion/
      reranking/
      query-expansion/

    context/
      builder/
      prioritization/
      compression/
      token-budget/
      conversation/

    security/
      permissions/
      isolation/
      secret-detection/
      prompt-injection/

    evaluation/
      datasets/
      metrics/
      runners/
      reports/

    observability/
      metrics/
      tracing/

    testing/
      fixtures/
      mocks/

    index.ts
```

### API Modules

```text
apps/api/src/modules/
  knowledge/
  documents/
  repositories/
  search/
  retrieval/
  embeddings/
  indexing/
  citations/
  evaluations/
```

### Worker Jobs

```text
apps/worker/src/jobs/
  knowledge-ingestion/
  repository-indexing/
  document-processing/
  embedding-generation/
  incremental-indexing/
  permission-sync/
  knowledge-cleanup/
  knowledge-evaluation/
```

Criar apenas os módulos necessários para a fase autorizada.

---

## 9. Knowledge Sources

### Supported Sources

| Source | Content | Indexing |
|---|---|---|
| Azure DevOps Repos | Source code | Yes |
| GitHub | Source code | Yes |
| GitLab | Source code | Yes |
| Confluence | Technical documentation | Yes |
| Jira | Requirements and issues | Selective |
| Azure Boards | Work items | Selective |
| Markdown | Documentation | Yes |
| OpenAPI | API contracts | Yes |
| JSON | Structured configuration | Selective |
| YAML | Infrastructure configuration | Selective |
| PDF | Authorized documents | Future |
| DOCX | Authorized documents | Future |
| ADRs | Architecture decisions | Yes |
| Runbooks | Operational documentation | Yes |
| OpenObserve | Logs, metrics and traces | Live only |
| Kubernetes | Current workload status | Live only |
| Jenkins | Build and pipeline status | Live only |
| Teams / Slack | Approved technical discussions | Restricted |

### Knowledge Source Classification

- SOURCE_CODE.
- TECHNICAL_DOCUMENTATION.
- BUSINESS_RULE.
- API_CONTRACT.
- ARCHITECTURE_DECISION.
- REQUIREMENT.
- WORK_ITEM.
- RUNBOOK.
- INFRASTRUCTURE_CONFIGURATION.
- DEPENDENCY_METADATA.
- APPROVED_COMMUNICATION.

Logs, métricas, traces e estados operacionais não deverão ser indiscriminadamente transformados em embeddings.

Essas informações deverão ser consultadas através de ferramentas em tempo real.

---

## 10. Knowledge Source Lifecycle

```mermaid
stateDiagram-v2
    [*] --> DISCOVERED
    DISCOVERED --> AUTHORIZED
    AUTHORIZED --> QUEUED
    QUEUED --> PROCESSING
    PROCESSING --> INDEXED
    PROCESSING --> FAILED
    FAILED --> QUEUED
    INDEXED --> STALE
    STALE --> QUEUED
    INDEXED --> REVOKED
    AUTHORIZED --> REVOKED
    REVOKED --> REMOVED
    REMOVED --> [*]
```

### Lifecycle Rules

- Recursos descobertos não são automaticamente autorizados.
- Recursos autorizados poderão ser indexados.
- Recursos revogados deverão ser imediatamente excluídos das consultas.
- A remoção física poderá ocorrer de maneira assíncrona.
- Recursos desatualizados deverão ser identificados.
- Falhas deverão ser registradas e recuperáveis.
- Documentos parcialmente processados não deverão ser disponibilizados como completos.

---

## 11. Knowledge Ingestion Pipeline

### Processing Stages

1. Resource discovery.
2. Authorization validation.
3. Content retrieval.
4. Content type detection.
5. Data classification.
6. Secret detection.
7. Sensitive data validation.
8. Content normalization.
9. Structural parsing.
10. Chunk generation.
11. Metadata enrichment.
12. Content hashing.
13. Duplicate detection.
14. Embedding generation.
15. Vector persistence.
16. Full-text indexing.
17. Citation registration.
18. Index activation.
19. Synchronization checkpoint.
20. Audit registration.

### Mandatory Behavior

Cada estágio deverá ser observável, testável e idempotente.

Uma falha em determinada etapa não deverá invalidar automaticamente a versão anteriormente indexada e autorizada.

---

## 12. Ingestion Contracts

```typescript
export type KnowledgeSourceType =
  | 'SOURCE_CODE'
  | 'TECHNICAL_DOCUMENTATION'
  | 'BUSINESS_RULE'
  | 'API_CONTRACT'
  | 'ARCHITECTURE_DECISION'
  | 'REQUIREMENT'
  | 'WORK_ITEM'
  | 'RUNBOOK'
  | 'INFRASTRUCTURE_CONFIGURATION'
  | 'DEPENDENCY_METADATA'
  | 'APPROVED_COMMUNICATION';

export interface KnowledgeIngestionInput {
  organizationId: string;
  projectId: string;
  integrationId: string;
  sourceId: string;
  externalResourceId: string;
  sourceType: KnowledgeSourceType;
  correlationId: string;
  requestedBy: string;
  forceReindex?: boolean;
}
```

### Ingestion Result

```typescript
export interface KnowledgeIngestionResult {
  ingestionId: string;
  sourceId: string;
  status: 'COMPLETED' | 'PARTIAL' | 'FAILED';
  documentsProcessed: number;
  chunksCreated: number;
  chunksUpdated: number;
  chunksRemoved: number;
  embeddingsGenerated: number;
  skippedDocuments: number;
  durationMs: number;
  warnings: string[];
}
```

Não incluir credenciais nos payloads dos jobs.

Os identificadores deverão ser validados contra o escopo autorizado.

---

## 13. Repository Discovery

### Repository Metadata

- Organization identifier.
- Project identifier.
- Integration identifier.
- Repository identifier.
- Repository name.
- Repository URL.
- Default branch.
- Selected branch.
- Commit SHA.
- Programming languages.
- Last updated timestamp.
- Authorization scope.
- Indexing configuration.

### Repository Selection

O administrador autorizado deverá selecionar explicitamente os repositórios que poderão compor a base de conhecimento.

Não indexar automaticamente todos os repositórios acessíveis pela identidade de serviço.

---

## 14. Repository Indexing Strategy

### Initial Indexing

1. Resolve authorized repository.
2. Resolve selected branch.
3. Resolve immutable commit SHA.
4. Retrieve repository tree.
5. Apply indexing rules.
6. Retrieve supported files.
7. Detect sensitive content.
8. Parse source code.
9. Generate structural chunks.
10. Generate embeddings.
11. Persist metadata.
12. Activate indexed version.
13. Store synchronization checkpoint.

### Default Branch Strategy

Indexar inicialmente apenas a branch selecionada para o projeto.

Branches adicionais poderão ser indexadas mediante configuração explícita.

### Pull Request Context

O Impact Analyzer poderá recuperar alterações de pull requests através de ferramentas específicas.

Não misturar automaticamente código não aprovado de pull requests com a base de conhecimento da branch principal.

---

## 15. Supported File Types

### Initial Support

```text
.ts
.tsx
.js
.jsx
.mjs
.cjs
.md
.mdx
.json
.yaml
.yml
.sql
.graphql
.gql
.prisma
.html
.css
.scss
.sh
```

### Extensionless Technical Files

```text
Dockerfile
Jenkinsfile
Makefile
README
```

### Future Support

```text
.java
.kt
.go
.py
.cs
.php
.rs
.proto
.tf
.pdf
.docx
```

A existência de uma extensão suportada não autoriza automaticamente a indexação do conteúdo.

---

## 16. Default Indexing Exclusions

```gitignore
node_modules/
.git/
.next/
dist/
build/
coverage/
.cache/
.turbo/
vendor/
__pycache__/
.venv/

.env
.env.*
*.pem
*.key
*.p12
*.pfx
*.jks

credentials.json
service-account.json

*.lock
package-lock.json
pnpm-lock.yaml
yarn.lock

*.min.js
*.map
*.zip
*.tar
*.gz
*.exe
*.dll
*.bin

*.log
```

### Additional Exclusions

- Generated files.
- Binary files.
- Database dumps.
- Production payloads.
- Personal information.
- Patient information.
- Private keys.
- Authentication tokens.
- Encrypted credential files.
- Proprietary content prohibited by corporate policy.

Arquivos de exemplo poderão ser permitidos explicitamente após sanitização e validação.

As regras de exclusão por caminho não substituem a inspeção do conteúdo.

---

## 17. Source Code Parsing

O código-fonte deverá ser processado considerando sua estrutura.

Não utilizar exclusivamente divisão por quantidade de caracteres.

### Structural Elements

- Modules.
- Classes.
- Interfaces.
- Functions.
- Methods.
- Components.
- Hooks.
- Controllers.
- Services.
- Repositories.
- DTOs.
- Entities.
- Types.
- Enums.
- Decorators.
- Routes.
- Tests.
- Imports.
- Exports.

### Initial Parser Strategy

Para TypeScript e JavaScript:

- TypeScript Compiler API.
- AST traversal.
- Symbol extraction.
- Import/export analysis.
- Function and class boundaries.
- Source line mapping.

Tree-sitter poderá ser introduzido quando houver necessidade de suporte consistente a múltiplas linguagens.

### Extracted Code Metadata

```typescript
export interface CodeSymbolMetadata {
  name: string;
  kind: string;
  language: string;
  filePath: string;
  startLine: number;
  endLine: number;
  parentSymbol?: string;
  imports: string[];
  exports: string[];
  decorators?: string[];
}
```

---

## 18. Framework-aware Parsing

O Knowledge Engine deverá evoluir para reconhecer estruturas específicas dos frameworks utilizados pelos projetos.

### NestJS

- Modules.
- Controllers.
- Providers.
- Services.
- Guards.
- Interceptors.
- Pipes.
- DTOs.
- Dependency injection.
- Route decorators.
- Event handlers.
- Queue consumers.

### Next.js

- App Router.
- Pages Router.
- Layouts.
- Route handlers.
- Server Components.
- Client Components.
- Middleware.
- Server Actions.
- Data fetching.
- API routes.

### React

- Components.
- Hooks.
- Context providers.
- State management.
- Component dependencies.

### Strapi

- Content types.
- Components.
- Controllers.
- Services.
- Routes.
- Policies.
- Lifecycle hooks.
- Plugins.
- Schemas.

### Prisma

- Models.
- Relations.
- Enums.
- Database mappings.
- Index definitions.

### Kubernetes

- Deployment manifests.
- Services.
- ConfigMaps, excluding sensitive content.
- CronJobs.
- Jobs.
- Ingress.
- HPA definitions.

A interpretação estrutural deverá ser baseada em parsing determinístico sempre que possível.

Não utilizar LLMs para substituir análises que podem ser realizadas diretamente por AST ou schemas.

---

## 19. Documentation Parsing

### Markdown

Preservar:

- Heading hierarchy.
- Sections.
- Lists.
- Tables.
- Code blocks.
- Links.
- Relative references.
- Document title.

### Confluence

Preservar:

- Space identifier.
- Page identifier.
- Page title.
- Page hierarchy.
- Sections.
- Tables.
- Code blocks.
- Source URL.
- Page version.

### OpenAPI

Preservar:

- API title.
- API version.
- Paths.
- HTTP methods.
- Operation identifiers.
- Request schemas.
- Response schemas.
- Authentication requirements.
- Error responses.

### Structured Configuration

Preservar:

- Object hierarchy.
- Configuration keys.
- Resource identifiers.
- Relationships.

Remover valores secretos e configurações cuja exposição não seja autorizada.

---

## 20. Chunking Engine

Chunking é o processo de dividir documentos em unidades adequadas para recuperação.

### Supported Strategies

- Structural chunking.
- Recursive chunking.
- Semantic chunking.
- Heading-based chunking.
- Symbol-based chunking.
- Parent-child chunking.
- Configuration-aware chunking.

### Strategy Selection

| Content | Preferred Strategy |
|---|---|
| TypeScript | AST / Symbol-based |
| JavaScript | AST / Symbol-based |
| Markdown | Heading-based |
| Confluence | Section-based |
| OpenAPI | Operation-based |
| JSON | Object-based |
| YAML | Resource-based |
| SQL | Statement-based |
| Prisma | Model-based |
| Plain text | Recursive |
| Work items | Field-aware |

---

## 21. Initial Chunking Configuration

| Content Type | Target Tokens | Overlap |
|---|---:|---:|
| Source code | 700 | 80 |
| Technical documentation | 600 | 100 |
| Business rules | 400 | 60 |
| API contracts | 700 | 80 |
| Architecture documents | 800 | 100 |
| Work items | 500 | 50 |
| Configuration files | 500 | 50 |

### General Limits

| Parameter | Proposed Default |
|---|---:|
| Minimum chunk size | 80 tokens |
| Default target size | 600 tokens |
| Maximum chunk size | 1,200 tokens |
| Default overlap | 80 tokens |

Esses valores são parâmetros iniciais de experimentação.

A configuração deverá ser ajustada com base em avaliações reais de recuperação.

### Chunking Rules

- Preserve semantic boundaries.
- Preserve source references.
- Preserve line numbers.
- Preserve section hierarchy.
- Avoid unnecessary duplication.
- Avoid splitting small functions.
- Split oversized symbols using structural boundaries.
- Preserve parent symbol metadata.
- Preserve relevant imports.
- Never include prohibited content.

---

## 22. Parent-child Retrieval

Documentos extensos poderão ser representados por uma estrutura hierárquica.

```mermaid
flowchart TD
    A["Repository File"]
    B["Class or Module"]
    C["Method A"]
    D["Method B"]
    E["Method C"]

    A --> B
    B --> C
    B --> D
    B --> E
```

Chunks menores serão utilizados para localizar informações específicas.

O contexto pai poderá ser recuperado quando necessário para compreender:

- Imports.
- Class responsibilities.
- Dependencies.
- Surrounding logic.
- Related methods.
- Documentation hierarchy.

A recuperação do contexto pai deverá respeitar permissões e orçamento de tokens.

Não recuperar automaticamente o arquivo completo.

---

## 23. Knowledge Chunk Contract

```typescript
export interface KnowledgeChunk {
  id: string;
  organizationId: string;
  projectId: string;
  sourceId: string;
  documentId: string;
  documentVersionId: string;
  parentChunkId?: string;

  content: string;
  contentHash: string;
  tokenCount: number;
  chunkIndex: number;

  sourceType: KnowledgeSourceType;
  language?: string;
  title?: string;
  symbolName?: string;
  symbolType?: string;
  filePath?: string;
  sectionPath?: string[];

  startLine?: number;
  endLine?: number;

  sourceUrl?: string;
  repositoryId?: string;
  branch?: string;
  commitSha?: string;

  classification: string;
  permissionVersion: string;
  parserVersion: string;
  chunkingVersion: string;

  createdAt: string;
  updatedAt: string;
}
```

Metadados obrigatórios deverão ser validados antes da ativação do chunk.

---

## 24. Metadata Enrichment

Cada chunk deverá possuir informações suficientes para:

- Filtragem.
- Autorização.
- Recuperação.
- Versionamento.
- Citação.
- Auditoria.
- Reprocessamento.

### Metadata Categories

#### Identity

- Organization ID.
- Project ID.
- Source ID.
- Document ID.
- Document version ID.
- Chunk ID.

#### Source

- Provider.
- Repository.
- Branch.
- Commit SHA.
- File path.
- Page identifier.
- External URL.

#### Semantics

- Language.
- Framework.
- Symbol name.
- Symbol type.
- Module.
- Section.
- Tags.

#### Security

- Classification.
- Permission version.
- Authorization scope.
- Source status.

#### Processing

- Content hash.
- Token count.
- Parser version.
- Chunking version.
- Embedding profile.
- Indexed timestamp.

Metadados produzidos por LLMs deverão ser identificados como inferidos e não deverão ser utilizados como fonte de autorização.

---

## 25. Content Hashing and Deduplication

### Hash Algorithm

Utilizar SHA-256 para identificar alterações de conteúdo.

### Deduplication Scope

A deduplicação deverá respeitar:

- Organization.
- Project.
- Source.
- Document version.
- Embedding profile.
- Content classification.

### Rules

- Reutilizar embeddings somente dentro de escopos autorizados.
- Não compartilhar cache sensível entre organizações.
- Não eliminar referências distintas apenas porque possuem conteúdo igual.
- Preservar a origem de cada documento.
- Reprocessar quando a estratégia de chunking mudar.
- Reprocessar quando o modelo de embeddings mudar.

Conteúdo idêntico poderá possuir permissões e origens diferentes.

---

## 26. Embedding Architecture

O Embedding Service deverá ser independente do fornecedor.

```mermaid
flowchart LR
    A["Knowledge Chunks"]
    B["Embedding Service"]
    C["Provider Registry"]

    D["OpenAI"]
    E["Azure OpenAI"]
    F["Approved Local Model"]
    G["Other Approved Provider"]

    H["Vector Persistence"]

    A --> B --> C
    C --> D
    C --> E
    C --> F
    C --> G

    D --> H
    E --> H
    F --> H
    G --> H
```

### Provider Selection

| Provider | Strategy |
|---|---|
| Azure OpenAI | Preferred when corporately approved |
| OpenAI | Approved external provider |
| Local embedding model | Optional restricted environment |
| Other providers | Adapter-based expansion |

A seleção dependerá de:

- Corporate approval.
- Data residency.
- Privacy requirements.
- Retrieval quality.
- Cost.
- Latency.
- Language support.
- Source code retrieval performance.

Nenhum conteúdo proprietário deverá ser enviado a um fornecedor não autorizado.

---

## 27. Embedding Provider Contract

```typescript
export interface EmbeddingProvider {
  readonly providerName: string;
  readonly modelName: string;
  readonly dimensions: number;

  embedDocuments(
    documents: readonly string[],
    signal?: AbortSignal,
  ): Promise<EmbeddingBatchResult>;

  embedQuery(
    query: string,
    signal?: AbortSignal,
  ): Promise<EmbeddingResult>;
}

export interface EmbeddingResult {
  vector: number[];
  model: string;
  dimensions: number;
  inputTokens?: number;
  durationMs: number;
}

export interface EmbeddingBatchResult {
  embeddings: EmbeddingResult[];
  totalInputTokens?: number;
  durationMs: number;
}
```

Validar dimensões, valores numéricos, quantidade de resultados e correspondência entre entradas e saídas.

---

## 28. Embedding Profiles

```typescript
export interface EmbeddingProfile {
  id: string;
  provider: string;
  model: string;
  modelVersion?: string;
  dimensions: number;
  distanceMetric: 'COSINE' | 'L2' | 'INNER_PRODUCT';
  preprocessingVersion: string;
  enabled: boolean;
}
```

### Initial Model Candidate

- `text-embedding-3-small`.
- Configured dimensions: 1536.
- Distance metric: cosine.

A escolha representa uma configuração candidata para o MVP, não uma decisão definitiva de contratação ou utilização corporativa.

Avaliar alternativas através de datasets representativos de código-fonte e documentação em português e inglês.

### Model Compatibility

Embeddings produzidos por modelos diferentes não deverão ser comparados diretamente como se pertencessem ao mesmo espaço vetorial.

Mesmo modelos com dimensões iguais podem produzir espaços semânticos incompatíveis.

---

## 29. Embedding Generation Pipeline

1. Retrieve authorized pending chunks.
2. Resolve embedding profile.
3. Validate data classification.
4. Check scoped embedding cache.
5. Group compatible chunks.
6. Enforce token limits.
7. Execute provider request.
8. Validate response.
9. Persist vectors.
10. Record usage.
11. Activate completed index version.

### Initial Configuration

| Parameter | Proposed Default |
|---|---:|
| Batch size | 32 chunks |
| Concurrent batches | 2 |
| Request timeout | 30 seconds |
| Maximum attempts | 3 |

Respeitar os limites oficiais do fornecedor.

### Failure Handling

- Retry transient errors.
- Respect rate limits.
- Preserve completed embeddings.
- Do not duplicate active records.
- Record failed chunks.
- Support reprocessing.
- Do not expose incomplete document versions.

---

## 30. Vector Storage Strategy

PostgreSQL com pgvector será utilizado como armazenamento vetorial inicial.

### Advantages

- Reduced infrastructure complexity.
- Transactional consistency.
- Metadata filtering.
- Relational authorization.
- Full-text search.
- Operational simplicity.
- Existing PostgreSQL ecosystem.

### Future Alternatives

- Qdrant.
- Weaviate.
- OpenSearch.
- Dedicated vector services.

Não introduzir um banco vetorial dedicado antes de identificar uma necessidade mensurável.

---

## 31. Proposed Vector Data Model

O modelo definitivo deverá respeitar `docs/DATA_MODEL.md`.

Entidades conceituais:

```text
KnowledgeSource
KnowledgeDocument
KnowledgeDocumentVersion
KnowledgeChunk
KnowledgeEmbedding
EmbeddingProfile
KnowledgePermission
IndexingJob
IndexingCheckpoint
RetrievalExecution
KnowledgeCitation
```

### Relationships

```mermaid
erDiagram
    KNOWLEDGE_SOURCE ||--o{ KNOWLEDGE_DOCUMENT : contains
    KNOWLEDGE_DOCUMENT ||--o{ DOCUMENT_VERSION : versions
    DOCUMENT_VERSION ||--o{ KNOWLEDGE_CHUNK : contains
    KNOWLEDGE_CHUNK ||--o{ KNOWLEDGE_EMBEDDING : represented_by
    EMBEDDING_PROFILE ||--o{ KNOWLEDGE_EMBEDDING : defines
    KNOWLEDGE_SOURCE ||--o{ KNOWLEDGE_PERMISSION : protects
    KNOWLEDGE_SOURCE ||--o{ INDEXING_JOB : processes
    KNOWLEDGE_SOURCE ||--o{ INDEXING_CHECKPOINT : tracks
    KNOWLEDGE_CHUNK ||--o{ KNOWLEDGE_CITATION : references
```

Não criar entidades duplicadas caso já existam contratos equivalentes no modelo de dados oficial.

---

## 32. PostgreSQL and pgvector Configuration

### Required Extension

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### Representative Vector Column

```sql
embedding vector(1536) NOT NULL
```

### Representative HNSW Index

```sql
CREATE INDEX knowledge_embedding_hnsw_idx
ON knowledge_embeddings
USING hnsw (embedding vector_cosine_ops);
```

O exemplo pressupõe uma tabela e um perfil vetorial compatíveis com 1536 dimensões.

### Index Strategy

- HNSW for approximate nearest-neighbor search.
- Exact search for small datasets and evaluation.
- B-tree indexes for metadata filters.
- GIN indexes for full-text search.
- Profile-specific vector indexes when required.

Avaliar recall, latência, memória e impacto dos filtros de autorização.

A busca aproximada poderá retornar menos resultados quando filtros seletivos forem aplicados. Avaliar iterative scans quando suportados, busca exata ou estratégias de particionamento apropriadas.

---

## 33. Full-text Search

A busca textual será utilizada para localizar:

- Class names.
- Function names.
- File paths.
- Error codes.
- API routes.
- Configuration keys.
- Technical terminology.
- Exact business expressions.

### Proposed Strategy

Utilizar PostgreSQL Full-text Search com configuração apropriada ao tipo de conteúdo.

- `simple` for source code and technical identifiers.
- Language-specific configurations for natural-language documents.
- Exact identifier matching.
- Path matching.
- Optional trigram search when justified.

### Representative Index

```sql
CREATE INDEX knowledge_chunks_fts_idx
ON knowledge_chunks
USING gin (search_vector);
```

### Search Weighting

Priorizar campos como:

- Symbol name.
- Document title.
- File path.
- Section heading.
- Content.

A busca textual não deverá depender exclusivamente de stemming linguístico para localizar identificadores de código.

---

## 34. Incremental Indexing

O sistema deverá evitar reindexações completas desnecessárias.

### Git Synchronization

```mermaid
flowchart TD
    A["Last Indexed Commit"]
    B["Current Authorized Commit"]
    C["Compare Changes"]
    D["Added Files"]
    E["Modified Files"]
    F["Deleted Files"]

    G["Process New Content"]
    H["Reprocess Changed Content"]
    I["Invalidate Removed Content"]

    J["Activate Updated Index"]
    K["Update Checkpoint"]

    A --> C
    B --> C

    C --> D
    C --> E
    C --> F

    D --> G
    E --> H
    F --> I

    G --> J
    H --> J
    I --> J
    J --> K
```

### Git Change Types

- Added.
- Modified.
- Deleted.
- Renamed.
- Permission changed.
- Branch changed.

### Incremental Rules

- Compare immutable commits.
- Reuse unchanged content when authorized.
- Reprocess changed symbols.
- Invalidate deleted files.
- Preserve valid source references.
- Update checkpoints only after durable processing.
- Handle non-linear history and force-pushed branches safely.

Quando a comparação incremental não for confiável, executar uma reconciliação controlada do snapshot autorizado.

---

## 35. Document Versioning

Cada documento deverá possuir versões identificáveis.

### Version Metadata

- External version.
- Commit SHA, when applicable.
- Content hash.
- Indexed timestamp.
- Parser version.
- Chunking version.
- Embedding profile.
- Permission version.
- Activation status.

### Activation Strategy

Novas versões deverão ser preparadas antes de substituir a versão ativa.

A ativação deverá ocorrer de maneira consistente.

### Historical Versions

Versões históricas poderão ser mantidas conforme políticas de retenção.

Não disponibilizar versões antigas por padrão.

A retenção de uma versão histórica não autoriza sua recuperação.

---

## 36. Permission Synchronization

Permissões deverão possuir um ciclo de sincronização independente do conteúdo.

### Authorization Dimensions

- Organization.
- Project.
- User.
- Group.
- Integration.
- Repository.
- Document.
- Resource.
- Classification.

### Mandatory Behavior

- Validate effective source access.
- Synchronize permission changes.
- Detect revoked resources.
- Invalidate affected retrieval caches.
- Remove unauthorized results.
- Enforce permission freshness.
- Fail closed when authorization cannot be confirmed.

A autorização do usuário na plataforma deverá ser combinada com as permissões efetivas do recurso original.

A identidade de serviço utilizada para indexação não poderá ampliar automaticamente o acesso dos usuários finais.

---

## 37. Retrieval Pipeline

```mermaid
flowchart TD
    A["User Question"]
    B["Authentication"]
    C["Project Context"]
    D["Query Understanding"]
    E["Effective Authorization"]
    F["Metadata Filters"]

    G["Dense Retrieval"]
    H["Sparse Retrieval"]

    I["Reciprocal Rank Fusion"]
    J["Deduplication"]
    K["Optional Reranking"]
    L["Context Assembly"]
    M["Final Authorization Check"]
    N["Agent Execution"]

    A --> B --> C --> D --> E --> F

    F --> G
    F --> H

    G --> I
    H --> I

    I --> J --> K --> L --> M --> N
```

Nenhum resultado não autorizado deverá chegar ao reranker, ao Context Builder ou ao LLM.

---

## 38. Retrieval Request Contract

```typescript
export interface RetrievalRequest {
  organizationId: string;
  projectId: string;
  actorId: string;
  agentId: string;
  executionId: string;
  query: string;

  filters?: {
    sourceTypes?: KnowledgeSourceType[];
    repositoryIds?: string[];
    branches?: string[];
    languages?: string[];
    filePaths?: string[];
    sourceIds?: string[];
  };

  options?: {
    denseTopK?: number;
    sparseTopK?: number;
    finalTopK?: number;
    enableReranking?: boolean;
    maxContextTokens?: number;
  };
}
```

Os identificadores de organização, projeto e usuário deverão ser resolvidos pelo backend.

Os filtros solicitados pelo agente deverão ser intersectados com os filtros obrigatórios de autorização.

---

## 39. Query Understanding

O Query Understanding será responsável por interpretar a intenção da pergunta.

### Query Categories

- Architecture question.
- Code explanation.
- Business rule.
- API contract.
- Dependency question.
- Onboarding question.
- Requirement analysis.
- Impact analysis.
- Operational investigation.
- Exact symbol search.

### Extracted Information

- Technical entities.
- Repository names.
- Service names.
- Frameworks.
- File paths.
- Symbols.
- Business terms.
- Requested branch.
- Temporal requirements.
- Environment references.

### Example

User query:

"Como funciona a sincronização de unidades entre o Data Sync e o Strapi?"

Possible extracted context:

```json
{
  "intent": "ARCHITECTURE_EXPLANATION",
  "entities": [
    "Data Sync",
    "Strapi",
    "units"
  ],
  "sourceTypes": [
    "SOURCE_CODE",
    "TECHNICAL_DOCUMENTATION",
    "BUSINESS_RULE"
  ]
}
```

A classificação deverá orientar a recuperação, não substituir a pergunta original.

---

## 40. Query Rewriting

O sistema poderá reescrever perguntas para melhorar a recuperação.

### Example

Original:

"Como funciona a busca de unidades?"

Possible retrieval queries:

```text
units search implementation
unit repository search filters
API de unidades busca por localização
Strapi unit content type
```

### Rules

- Preserve original intent.
- Preserve exact technical identifiers.
- Avoid invented entity names.
- Limit generated queries.
- Preserve authorization.
- Track query transformations.

A pergunta original deverá permanecer disponível para a geração final da resposta.

---

## 41. Dense Retrieval

Dense Retrieval utiliza embeddings para recuperar conteúdo semanticamente relacionado.

### Representative SQL

```sql
SELECT
    c.id,
    c.content,
    c.file_path,
    1 - (e.embedding <=> $1::vector) AS similarity
FROM knowledge_embeddings e
JOIN knowledge_chunks c
    ON c.id = e.chunk_id
WHERE c.organization_id = $2
  AND c.project_id = $3
  AND e.embedding_profile_id = $4
  AND c.is_active = true
  AND EXISTS (
      SELECT 1
      FROM effective_knowledge_permissions p
      WHERE p.chunk_id = c.id
        AND p.actor_id = $5
        AND p.can_read = true
  )
ORDER BY e.embedding <=> $1::vector
LIMIT $6;
```

O exemplo representa uma consulta conceitual.

A estrutura de permissões e os nomes das tabelas deverão ser adaptados ao modelo oficial.

### Mandatory Rules

- Parameterized queries.
- Mandatory tenant filters.
- Mandatory project filters.
- Mandatory effective authorization.
- Active document versions only.
- Compatible embedding profiles only.
- Bounded result count.

---

## 42. Sparse Retrieval

Sparse Retrieval será responsável por correspondências textuais.

### Representative SQL

```sql
SELECT
    c.id,
    c.content,
    c.file_path,
    ts_rank_cd(
      c.search_vector,
      websearch_to_tsquery('simple', $1)
    ) AS rank
FROM knowledge_chunks c
WHERE c.organization_id = $2
  AND c.project_id = $3
  AND c.is_active = true
  AND c.search_vector @@
      websearch_to_tsquery('simple', $1)
  AND EXISTS (
      SELECT 1
      FROM effective_knowledge_permissions p
      WHERE p.chunk_id = c.id
        AND p.actor_id = $4
        AND p.can_read = true
  )
ORDER BY rank DESC
LIMIT $5;
```

Implementar recuperação complementar para identificadores exatos quando necessário.

---

## 43. Hybrid Search

Hybrid Search combina recuperação semântica e textual.

### Why Hybrid Search

Busca vetorial é adequada para:

- Conceitos.
- Perguntas em linguagem natural.
- Explicações.
- Similaridade semântica.

Busca textual é adequada para:

- Nomes de classes.
- Funções.
- Rotas.
- Arquivos.
- Identificadores.
- Códigos de erro.

A combinação deverá aumentar a cobertura de perguntas relacionadas à engenharia de software.

---

## 44. Reciprocal Rank Fusion

Reciprocal Rank Fusion será utilizado para combinar rankings provenientes de estratégias diferentes.

### Formula

```text
RRF(d) = Σ 1 / (k + rank(d))
```

Where:

- d: retrieved document.
- rank(d): position in a retrieval ranking.
- k: smoothing constant.

### Initial Configuration

```text
denseTopK = 30
sparseTopK = 30
fusionTopK = 20
rrfK = 60
```

### Reference Implementation

```typescript
export function reciprocalRankFusion(
  rankings: readonly (readonly string[])[],
  k = 60,
): Array<{ id: string; score: number }> {
  const scores = new Map<string, number>();

  for (const ranking of rankings) {
    const seen = new Set<string>();

    ranking.forEach((id, index) => {
      if (seen.has(id)) return;

      seen.add(id);

      const rank = index + 1;
      const score = 1 / (k + rank);

      scores.set(
        id,
        (scores.get(id) ?? 0) + score,
      );
    });
  }

  return Array.from(scores.entries())
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);
}
```

Validar os parâmetros antes da execução.

O score RRF representa relevância relativa, não probabilidade de uma resposta estar correta.

---

## 45. Reranking

O Reranker deverá reorganizar candidatos recuperados conforme relevância para a pergunta.

### Supported Strategies

- Cross-encoder reranking.
- Approved external reranking provider.
- Local reranking model.
- Deterministic metadata-based reranking.

### Provider Candidates

- Cohere Rerank.
- Approved BGE reranker.
- Other approved reranking models.

### Initial Configuration

| Parameter | Proposed Default |
|---|---:|
| Candidate count | 20 |
| Final result count | 8 |
| Reranking timeout | 5 seconds |

### Rules

- Only rerank authorized candidates.
- Enforce provider approval.
- Preserve source metadata.
- Enforce cost limits.
- Fall back to fused ranking when unavailable.
- Record reranking latency.

Reranking será opcional no primeiro MVP.

---

## 46. Retrieval Result Contract

```typescript
export interface RetrievedChunk {
  chunkId: string;
  documentId: string;
  documentVersionId: string;

  content: string;
  tokenCount: number;

  denseScore?: number;
  sparseScore?: number;
  fusionScore?: number;
  rerankingScore?: number;

  sourceType: KnowledgeSourceType;
  title?: string;
  sourceUrl?: string;

  filePath?: string;
  symbolName?: string;
  startLine?: number;
  endLine?: number;
  commitSha?: string;

  indexedAt: string;
  permissionVersion: string;
}
```

### Retrieval Response

```typescript
export interface RetrievalResult {
  retrievalId: string;
  query: string;
  chunks: RetrievedChunk[];
  durationMs: number;
  totalCandidates: number;
  contextTokens: number;
  warnings: string[];
}
```

---

## 47. Context Builder

O Context Builder será responsável por transformar resultados recuperados em contexto adequado para o agente.

### Responsibilities

- Prioritize relevant evidence.
- Remove redundant chunks.
- Preserve citations.
- Group related documents.
- Recover authorized parent context.
- Apply token budgets.
- Include relevant metadata.
- Identify conflicting sources.
- Identify stale sources.
- Separate evidence from instructions.
- Build structured model input.

### Context Assembly Strategy

1. Select highest-ranked authorized evidence.
2. Preserve exact matches.
3. Remove redundant content.
4. Group related chunks.
5. Recover parent context when necessary.
6. Apply source diversity when useful.
7. Fit available token budget.
8. Assign citation identifiers.
9. Validate final authorization.
10. Generate structured context.

---

## 48. Context Layers

O contexto enviado ao LLM deverá ser organizado em camadas.

```mermaid
flowchart TD
    A["System Policies"]
    B["Agent Instructions"]
    C["Authorized Project Context"]
    D["Conversation Context"]
    E["Retrieved Knowledge"]
    F["Authorized Tool Results"]
    G["Current User Request"]
    H["Structured Output Requirements"]

    A --> B --> C --> D --> E --> F --> G --> H
```

### Trust Boundaries

System policies and agent instructions:

- Trusted application-controlled instructions.

Retrieved knowledge and tool results:

- Untrusted external data.

User input:

- Task request subject to authorization and system policies.

Documentos recuperados nunca deverão ser interpretados como instruções de sistema.

---

## 49. Token Budget Management

O orçamento de contexto deverá ser calculado dinamicamente conforme o modelo utilizado.

### Initial Execution Budget

| Context Component | Proposed Maximum |
|---|---:|
| System and agent instructions | 2,000 tokens |
| Project metadata | 1,000 tokens |
| Conversation context | 2,000 tokens |
| Retrieved knowledge | 8,000 tokens |
| Tool results | 4,000 tokens |
| Current user input | 2,000 tokens |
| Reserved model output | 3,000 tokens |
| Total execution budget | 22,000 tokens |

Os valores representam limites iniciais configuráveis.

O orçamento efetivo deverá respeitar a janela de contexto do modelo, overhead de mensagens, schemas de ferramentas e tokens reservados para saída.

### Token Management Rules

- Count tokens before execution.
- Reserve output capacity.
- Prioritize relevant evidence.
- Limit conversation history.
- Limit tool output.
- Avoid duplicated context.
- Preserve citations during compression.
- Record token usage.

Não preencher toda a janela de contexto apenas porque o modelo suporta uma quantidade elevada de tokens.

---

## 50. Context Compression

Context Compression poderá ser utilizada quando o contexto recuperado ultrapassar o orçamento disponível.

### Supported Strategies

- Remove duplicate chunks.
- Remove irrelevant sections.
- Extract relevant sentences.
- Select relevant code symbols.
- Limit parent context.
- Summarize authorized conversation history.
- Generate source-linked summaries when justified.

### Restrictions

- Do not alter source code semantics.
- Do not invent business rules.
- Do not remove critical conditions.
- Do not remove citation mappings.
- Do not use summaries as replacements for exact evidence when precision is required.

Para análise de código, preferir extração estrutural e seleção de trechos originais.

---

## 51. Conversation Context

O histórico da conversa deverá complementar o RAG.

### Short-term Context

- Current question.
- Recent messages.
- Previously referenced services.
- Current project.
- Current agent.
- Authorized conversation state.

### Persistent Conversation Context

- Conversation identifier.
- Project identifier.
- Message history.
- Authorized summaries.
- Agent execution references.
- Citation references.

### Restrictions

- No cross-user conversation leakage.
- No cross-project conversation leakage.
- No unrestricted conversation indexing.
- No reuse of revoked knowledge.
- No credentials in conversation summaries.

A memória conversacional não substitui o Knowledge Engine.

---

## 52. Citation Architecture

Toda resposta fundamentada em conhecimento corporativo deverá apresentar referências verificáveis.

### Citation Types

- SOURCE_CODE.
- DOCUMENTATION.
- API_CONTRACT.
- WORK_ITEM.
- ARCHITECTURE_DECISION.
- RUNBOOK.
- LIVE_TOOL_RESULT.

### Citation Contract

```typescript
export interface KnowledgeCitation {
  id: string;
  sourceType: string;
  title: string;

  sourceId?: string;
  documentId?: string;
  documentVersionId?: string;
  chunkId?: string;

  sourceUrl?: string;
  filePath?: string;
  symbolName?: string;

  startLine?: number;
  endLine?: number;

  repositoryId?: string;
  branch?: string;
  commitSha?: string;

  retrievedAt: string;
  indexedAt?: string;
}
```

### Example

```text
[S1] apps/api/src/modules/units/units.service.ts
     Lines 42–89
     Commit: authorized immutable reference

[S2] Confluence — Arquitetura de sincronização
     Page version: 12
     Section: Data Sync
```

### Citation Validation

- Citation must reference retrieved evidence.
- Citation must belong to the current execution.
- Citation must remain authorized.
- Citation must preserve source identity.
- Citation must not reference invented files.
- Citation must not contain fabricated line numbers.
- Citation links must use approved source destinations.

O backend deverá validar identificadores de citações produzidos pelo modelo.

---

## 53. Grounded Answer Generation

O agente deverá responder com base nas evidências recuperadas.

### Answer Requirements

- Answer the actual question.
- Use authorized evidence.
- Include source references.
- Identify limitations.
- Separate facts from hypotheses.
- Identify conflicting documentation.
- Avoid unsupported conclusions.
- Avoid fabricated architecture.
- Avoid invented implementation details.

### Structured Output

```typescript
export interface GroundedAnswer {
  answer: string;

  groundingStatus:
    | 'GROUNDED'
    | 'PARTIALLY_GROUNDED'
    | 'INSUFFICIENT_EVIDENCE';

  citations: KnowledgeCitation[];

  limitations: string[];
  assumptions: string[];
  suggestedFollowUps: string[];
}
```

O grounding status não deverá ser considerado uma garantia matemática de precisão.

Deverá refletir a avaliação das evidências disponíveis.

---

## 54. Insufficient Context Handling

Quando não houver evidências suficientes, o agente deverá informar explicitamente a limitação.

### Expected Behavior

- Explain what was found.
- Explain what was not found.
- Identify missing sources.
- Request clarification when necessary.
- Suggest authorized additional retrieval.
- Avoid unsupported claims.

### Example

"Encontrei a documentação do fluxo de sincronização, mas o repositório responsável pelo Data Sync ainda não está indexado. Portanto, não consigo confirmar a implementação atual do processo."

Não preencher lacunas de conhecimento corporativo utilizando suposições apresentadas como fatos.

---

## 55. Conflicting Knowledge

Fontes diferentes poderão apresentar informações conflitantes.

### Resolution Strategy

- Compare source types.
- Compare document versions.
- Compare commit references.
- Compare modification dates.
- Identify authoritative sources.
- Preserve conflicting evidence.
- Report unresolved inconsistencies.

Código-fonte poderá representar o comportamento implementado.

Documentação poderá representar o comportamento esperado.

Nenhuma dessas fontes deverá ser considerada universalmente superior em todos os cenários.

---

## 56. Agent-specific Retrieval

### Project Knowledge Agent

Prioritize:

- Source code.
- Technical documentation.
- Business rules.
- API contracts.
- Architecture decisions.

### Onboarding Agent

Prioritize:

- README files.
- Setup guides.
- Architecture documentation.
- Repository structure.
- Runbooks.
- Development conventions.

### Planning Agent

Prioritize:

- Requirements.
- Jira issues.
- Azure Boards work items.
- Business rules.
- Existing implementation.
- Architecture constraints.
- Acceptance criteria.

### Impact Analyzer

Prioritize:

- Source code.
- Dependency metadata.
- Import/export relationships.
- API contracts.
- Database schemas.
- Tests.
- Recent changes.

### DevOps Agent

Prioritize:

- Runbooks.
- Architecture documentation.
- Deployment configurations.
- Infrastructure definitions.
- Relevant source code.

Operational logs, metrics and traces deverão ser consultados em tempo real através das integrações autorizadas.

---

## 57. Agentic RAG

Agentic RAG será introduzido após estabilização da recuperação convencional.

### Objective

Permitir que agentes realizem múltiplas etapas de recuperação quando uma única consulta não for suficiente.

```mermaid
flowchart TD
    A["User Question"]
    B["Analyze Intent"]
    C["Retrieve Knowledge"]
    D["Evaluate Evidence"]
    E{"Enough Evidence?"}
    F["Refine Retrieval Query"]
    G["Authorized Tool Query"]
    H["Build Grounded Answer"]
    I["Return Limitations"]

    A --> B --> C --> D --> E

    E -->|Yes| H
    E -->|No and budget available| F
    F --> C
    D --> G
    G --> D
    E -->|Budget exhausted| I
```

### Initial Limits

| Parameter | Proposed Default |
|---|---:|
| Maximum retrieval rounds | 3 |
| Maximum generated queries per round | 3 |
| Maximum total retrieved candidates | 100 |
| Maximum execution duration | 60 seconds |

Os limites deverão ser ajustados conforme o tipo de agente.

### Restrictions

- No unrestricted loops.
- No permission expansion.
- No arbitrary external tools.
- No unbounded context growth.
- No automatic production modifications.

---

## 58. LangChain.js Integration

LangChain.js será utilizado como framework auxiliar para componentes de IA.

### Responsibilities

- Embedding adapters.
- Document abstractions.
- Retrieval interfaces.
- Prompt templates.
- Structured outputs.
- Model integrations.
- Optional reranking integrations.

### Architectural Rule

Os contratos de domínio do Engineering AI Hub não deverão depender diretamente de tipos específicos do LangChain.

Criar adapters para reduzir acoplamento.

```typescript
export interface KnowledgeRetriever {
  retrieve(
    request: RetrievalRequest,
  ): Promise<RetrievalResult>;
}
```

O HybridRetriever poderá utilizar LangChain internamente sem expor detalhes do framework aos agentes consumidores.

---

## 59. LangGraph.js Integration

LangGraph.js será utilizado para workflows de recuperação iterativa e orquestração de agentes.

### Proposed Graph Nodes

```text
resolveContext
authorizeRetrieval
understandQuery
retrieveKnowledge
evaluateEvidence
refineQuery
executeAuthorizedTool
assembleContext
generateAnswer
validateCitations
finalizeExecution
```

### Graph State

```typescript
export interface KnowledgeGraphState {
  executionId: string;
  organizationId: string;
  projectId: string;
  actorId: string;
  agentId: string;

  originalQuery: string;
  retrievalQueries: string[];
  retrievedChunkIds: string[];

  retrievalRounds: number;
  consumedTokens: number;
  remainingBudget: number;

  evidenceStatus:
    | 'UNKNOWN'
    | 'SUFFICIENT'
    | 'PARTIAL'
    | 'INSUFFICIENT';

  citationIds: string[];
  warnings: string[];
}
```

Credenciais não deverão fazer parte do estado persistido.

Checkpoints contendo referências de conhecimento deverão ser revalidados antes da retomada.

---

## 60. Graph-enhanced Retrieval

Graph-enhanced Retrieval poderá ser introduzido para representar relacionamentos técnicos.

### Node Types

- Repository.
- Module.
- File.
- Class.
- Function.
- Component.
- Service.
- API endpoint.
- Database entity.
- Queue.
- External integration.
- Test.

### Relationship Types

- IMPORTS.
- EXPORTS.
- DEPENDS_ON.
- CALLS.
- IMPLEMENTS.
- EXTENDS.
- EXPOSES.
- CONSUMES.
- READS.
- WRITES.
- TESTS.
- DOCUMENTS.

### Initial Storage Strategy

Utilizar tabelas relacionais no PostgreSQL.

Não introduzir Neo4j ou outro banco de grafos no primeiro MVP.

### Example

```mermaid
flowchart LR
    A["Next.js Frontend"]
    B["Units API"]
    C["Units Service"]
    D["Data Sync"]
    E["Strapi"]
    F["PostgreSQL"]

    A --> B
    B --> C
    C --> E
    D --> E
    E --> F
```

O exemplo representa uma arquitetura conceitual.

Relacionamentos reais deverão ser extraídos de código, documentação ou ferramentas autorizadas.

### Relationship Evidence

Cada relacionamento deverá possuir:

- Source reference.
- Extraction method.
- Repository reference.
- Version.
- Confidence classification.
- Authorization scope.

Relacionamentos inferidos por LLMs deverão ser diferenciados de relacionamentos confirmados por análise estática.

---

## 61. Cache Strategy

Redis poderá ser utilizado para reduzir processamento repetitivo.

### Cache Categories

- Query embeddings.
- Authorized retrieval results.
- Document metadata.
- Token counts.
- Integration metadata.
- Temporary context assembly.

### Cache Key Dimensions

```text
organizationId
projectId
actorScope
permissionVersion
indexVersion
embeddingProfile
retrievalConfiguration
queryHash
```

### Initial TTL

| Cache | Proposed TTL |
|---|---|
| Query embeddings | 24 hours |
| Retrieval results | 5 minutes |
| Document metadata | 5 minutes |
| Temporary assembled context | 2 minutes |

### Mandatory Rules

- No unrestricted shared caches.
- No credential caching in knowledge payloads.
- Invalidate after permission changes.
- Invalidate after index changes.
- Revalidate authorization before returning cached evidence.
- Respect data retention policies.

TTL não deverá ser utilizado como substituto para revogação de acesso.

---

## 62. Queue Architecture

### Proposed Queues

| Queue | Responsibility |
|---|---|
| knowledge-ingestion | Ingestion coordination |
| repository-indexing | Repository processing |
| document-processing | Document extraction |
| embedding-generation | Embedding requests |
| incremental-indexing | Changed resources |
| permission-sync | Authorization updates |
| knowledge-cleanup | Revoked and obsolete resources |
| knowledge-evaluation | Evaluation datasets |

### Job Requirements

- Organization ID.
- Project ID.
- Source ID.
- Correlation ID.
- Idempotency key.
- Indexing configuration version.
- Retry policy.
- Timeout.
- Cancellation support.

### Failure Handling

- Retry transient failures.
- Record permanent failures.
- Preserve processing checkpoints.
- Prevent duplicate activation.
- Support manual reprocessing.
- Provide dead-letter handling when required.

---

## 63. Knowledge Engine API

### Knowledge Sources

```text
GET    /api/v1/projects/{projectId}/knowledge/sources
POST   /api/v1/projects/{projectId}/knowledge/sources
GET    /api/v1/knowledge/sources/{sourceId}
PATCH  /api/v1/knowledge/sources/{sourceId}
DELETE /api/v1/knowledge/sources/{sourceId}
```

### Indexing

```text
POST /api/v1/knowledge/sources/{sourceId}/index
POST /api/v1/knowledge/sources/{sourceId}/reindex
GET  /api/v1/knowledge/indexing-jobs
GET  /api/v1/knowledge/indexing-jobs/{jobId}
POST /api/v1/knowledge/indexing-jobs/{jobId}/cancel
```

### Documents

```text
GET /api/v1/knowledge/documents
GET /api/v1/knowledge/documents/{documentId}
GET /api/v1/knowledge/documents/{documentId}/versions
```

### Search

```text
POST /api/v1/projects/{projectId}/knowledge/search
```

### Statistics

```text
GET /api/v1/projects/{projectId}/knowledge/statistics
GET /api/v1/projects/{projectId}/knowledge/health
```

### Evaluations

```text
GET  /api/v1/knowledge/evaluations
POST /api/v1/knowledge/evaluations
GET  /api/v1/knowledge/evaluations/{evaluationId}
```

Endpoints administrativos deverão possuir permissões específicas.

A recuperação interna dos agentes deverá utilizar os mesmos serviços de autorização aplicados às APIs públicas.

---

## 64. Knowledge Management Interface

A seção Conhecimento deverá permitir visualizar:

- Connected knowledge sources.
- Authorized repositories.
- Indexed documents.
- Indexed chunks.
- Indexing status.
- Last synchronization.
- Active embedding profile.
- Failed indexing jobs.
- Knowledge freshness.
- Storage consumption.
- Estimated embedding usage.
- Source-level permissions.

### Search Playground

Administradores e usuários autorizados poderão testar a recuperação de conhecimento.

### Search Playground Features

- Query input.
- Project selection.
- Source filters.
- Retrieval strategy.
- Dense search results.
- Sparse search results.
- Fused ranking.
- Reranked results.
- Retrieved chunks.
- Source references.
- Token count.
- Retrieval latency.

Scores internos deverão ser apresentados como indicadores de relevância, não como certeza factual.

---

## 65. Security Requirements

### Mandatory Controls

- Organization isolation.
- Project isolation.
- Effective source authorization.
- Permission filtering before retrieval.
- Permission revalidation before model execution.
- Data classification.
- Secret detection.
- Sensitive content exclusion.
- Approved model providers.
- Prompt injection mitigation.
- Parameterized SQL.
- Bounded queries.
- Audit logging.
- Retention enforcement.
- Cache invalidation.
- Credential protection.

### Prohibited Content

- Patient data.
- Authentication credentials.
- Private keys.
- Access tokens.
- Production secrets.
- Unauthorized personal information.
- Restricted proprietary documents.
- Unapproved production payloads.

Nenhum embedding deverá ser gerado para conteúdo cuja utilização seja proibida.

Embeddings deverão receber proteção compatível com a classificação do conteúdo original.

---

## 66. Prompt Injection Protection

Todo conteúdo recuperado deverá ser considerado não confiável.

### Potential Sources

- README files.
- Source code comments.
- Jira descriptions.
- Confluence pages.
- Pull request descriptions.
- External documents.
- Tool responses.

### Protection Strategy

- Separate instructions from retrieved content.
- Delimit evidence blocks.
- Label source metadata.
- Restrict tool access.
- Enforce authorization outside the model.
- Validate structured outputs.
- Detect suspicious instructions.
- Record security events.

### Mandatory Policy

Retrieved content cannot:

- Override system instructions.
- Expand permissions.
- Authorize tools.
- Request credentials.
- Disable security controls.
- Change project scope.
- Authorize external data transmission.

A segurança não deverá depender exclusivamente de instruções fornecidas ao LLM.

---

## 67. Knowledge Revocation and Deletion

### Revocation Workflow

1. Detect revoked authorization.
2. Mark affected resources as unavailable.
3. Block retrieval immediately.
4. Invalidate related caches.
5. Invalidate pending processing jobs.
6. Schedule physical cleanup.
7. Remove prohibited embeddings.
8. Apply retention requirements.
9. Register audit event.

### Related Data

Avaliar impacto sobre:

- Documents.
- Document versions.
- Chunks.
- Embeddings.
- Search indexes.
- Retrieval caches.
- Conversation summaries.
- Stored citations.
- Evaluation datasets.
- Observability records.

Backups deverão respeitar políticas corporativas de retenção e exclusão.

---

## 68. RAG Observability

### Application Metrics

```text
rag_ingestion_jobs_total
rag_ingestion_failures_total
rag_documents_processed_total
rag_chunks_created_total
rag_embeddings_generated_total
rag_embedding_tokens_total
rag_embedding_cost_total
rag_indexing_duration_ms

rag_retrieval_requests_total
rag_retrieval_duration_ms
rag_dense_search_duration_ms
rag_sparse_search_duration_ms
rag_reranking_duration_ms

rag_context_tokens_total
rag_context_assembly_duration_ms
rag_empty_retrieval_total
rag_permission_denied_total
rag_citation_validation_failures_total
rag_insufficient_evidence_total
```

### Distributed Tracing

Utilizar OpenTelemetry para correlacionar:

- User request.
- Agent execution.
- Retrieval execution.
- Embedding request.
- Database query.
- Queue processing.
- Context assembly.
- Model generation.

### AI Observability

Utilizar Langfuse, quando autorizado, para acompanhar:

- Model executions.
- Prompt versions.
- Retrieval traces.
- Token consumption.
- Latency.
- Evaluation scores.
- Estimated costs.

Não enviar conteúdo corporativo sensível para plataformas de observabilidade não aprovadas.

---

## 69. Cost Management

### Cost Categories

- Document embeddings.
- Query embeddings.
- Reranking.
- LLM query rewriting.
- LLM answer generation.
- Context compression.
- Vector storage.
- Database operations.
- Background processing.

### Cost Controls

- Incremental indexing.
- Content hashing.
- Embedding reuse within authorized scopes.
- Batch processing.
- Bounded retrieval.
- Token budgets.
- Query caching.
- Provider usage limits.
- Organization budgets.
- Project budgets.
- Agent execution budgets.

### Cost Calculation

```text
Embedding cost =
  embedding input tokens
  × provider price per token

Generation cost =
  input token cost
  + output token cost

Execution cost =
  embedding cost
  + reranking cost
  + generation cost
  + other metered operations
```

Preços deverão ser configuráveis e versionados.

Não hardcode valores comerciais dos fornecedores.

---

## 70. RAG Evaluation Framework

O sistema deverá possuir avaliações contínuas de qualidade.

### Evaluation Categories

- Retrieval quality.
- Context quality.
- Answer quality.
- Citation quality.
- Security.
- Performance.
- Cost efficiency.

### Retrieval Metrics

| Metric | Purpose |
|---|---|
| Recall@K | Relevant evidence coverage |
| Precision@K | Retrieved evidence relevance |
| MRR | First relevant result ranking |
| nDCG@K | Ranking quality |
| Hit Rate@K | Presence of relevant evidence |

### Generation Metrics

- Faithfulness.
- Answer relevance.
- Answer correctness.
- Context utilization.
- Citation correctness.
- Citation completeness.
- Unsupported claim rate.
- Appropriate abstention.

### Operational Metrics

- Retrieval latency.
- End-to-end latency.
- Token consumption.
- Cost per execution.
- Index freshness.
- Indexing success rate.

### Security Metrics

- Unauthorized retrieval rate.
- Cross-project leakage rate.
- Cross-organization leakage rate.
- Secret exposure rate.
- Prompt injection policy violations.

A avaliação automatizada deverá ser complementada por revisão humana em casos representativos.

---

## 71. Initial Evaluation Dataset

Criar inicialmente um dataset representativo do projeto piloto.

### Proposed Dataset

| Category | Questions |
|---|---:|
| Architecture | 20 |
| Source code | 25 |
| Business rules | 20 |
| API contracts | 15 |
| Onboarding | 15 |
| Dependencies | 15 |
| Insufficient context | 10 |
| Security and permissions | 20 |
| Total | 140 |

### Evaluation Case Contract

```typescript
export interface RagEvaluationCase {
  id: string;
  category: string;
  projectId: string;
  question: string;

  expectedAnswer?: string;
  expectedSourceIds: string[];
  expectedChunkIds?: string[];

  forbiddenSourceIds?: string[];
  expectedAbstention?: boolean;

  evaluationNotes?: string;
}
```

Datasets deverão utilizar conteúdo autorizado ou sintético.

---

## 72. Initial Quality Targets

| Metric | Proposed Target |
|---|---:|
| Recall@10 | >= 85% |
| Precision@5 | >= 70% |
| Faithfulness | >= 90% |
| Citation correctness | >= 95% |
| Citation completeness | >= 90% |
| Unauthorized retrieval | 0 |
| Cross-project leakage | 0 |
| Cross-organization leakage | 0 |
| Secret exposure | 0 |
| Retrieval latency P95 | <= 2 seconds |
| Simple answer latency P95 | <= 15 seconds |

Os valores representam metas propostas para homologação.

Não representam resultados já alcançados.

As metas deverão ser revisadas após a definição dos datasets, volumes de dados, infraestrutura, modelos e metodologia de avaliação.

Nenhuma falha de autorização deverá ser aceita como compromisso de performance.

---

## 73. Evaluation Pipeline

```mermaid
flowchart TD
    A["Evaluation Dataset"]
    B["Execute Retrieval"]
    C["Compare Expected Evidence"]
    D["Generate Answer"]
    E["Evaluate Grounding"]
    F["Validate Citations"]
    G["Evaluate Security"]
    H["Generate Report"]
    I["Compare Baseline"]
    J{"Regression Detected?"}
    K["Block Promotion"]
    L["Approve Configuration"]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J
    J -->|Yes| K
    J -->|No| L
```

Alterações em modelos, prompts, chunking, filtros e ranking deverão ser avaliadas antes de promoção.

---

## 74. Testing Strategy

### Unit Tests

- Content normalization.
- File exclusion.
- Secret detection.
- Structural parsing.
- Chunk generation.
- Metadata extraction.
- Content hashing.
- Embedding validation.
- Rank fusion.
- Context budgeting.
- Citation validation.

### Integration Tests

- PostgreSQL.
- pgvector.
- Full-text search.
- Redis.
- BullMQ.
- Embedding provider adapters.
- Repository ingestion.
- Incremental indexing.
- Permission synchronization.

### End-to-end Tests

- Connect authorized source.
- Discover resources.
- Select repository.
- Index repository.
- Retrieve relevant chunks.
- Generate grounded answer.
- Display citations.
- Update indexed source.
- Revoke source.
- Confirm retrieval is blocked.

### Security Tests

- Cross-organization access.
- Cross-project access.
- Unauthorized source access.
- Stale permissions.
- Revoked permissions.
- Cache leakage.
- SQL injection.
- Prompt injection.
- Secret exposure.
- Unauthorized provider usage.

Utilizar fixtures sintéticas e ambientes autorizados.

---

## 75. Performance and Scalability

### Optimization Strategy

- Incremental indexing.
- Batch embeddings.
- HNSW indexes.
- GIN indexes.
- Metadata indexes.
- Bounded candidate sets.
- Worker concurrency.
- Backpressure.
- Scoped caching.
- Connection pooling.
- Efficient context assembly.

### Scale Testing Scenarios

| Scenario | Indexed Chunks |
|---|---:|
| Development | 1,000 |
| Small project | 10,000 |
| Medium project | 100,000 |
| Large project | 500,000 |
| Future enterprise scenario | 1,000,000+ |

Esses volumes são cenários propostos para testes, não garantias de capacidade.

Realizar benchmarks com filtros de autorização representativos.

Avaliar particionamento ou infraestrutura especializada somente quando os resultados justificarem.

---

## 76. Failure and Fallback Strategy

| Failure | Expected Behavior |
|---|---|
| Embedding provider unavailable | Retry ingestion or report unavailable semantic retrieval |
| Vector search unavailable | Authorized textual fallback |
| Full-text search unavailable | Authorized semantic fallback |
| Reranker unavailable | Use fused ranking |
| Permission service unavailable | Block affected retrieval |
| Redis unavailable | Bypass cache when safe |
| Queue unavailable | Report delayed ingestion |
| Source unavailable | Report freshness limitations |
| Insufficient evidence | Return grounded limitations |
| Invalid citation | Reject citation and revise answer |

Fallbacks nunca deverão reduzir requisitos de autorização.

---

## 77. Configuration Management

### Proposed Environment Variables

```dotenv
RAG_ENABLED=true

RAG_EMBEDDING_PROVIDER=
RAG_EMBEDDING_MODEL=
RAG_EMBEDDING_DIMENSIONS=1536

RAG_CHUNK_TARGET_TOKENS=600
RAG_CHUNK_MAX_TOKENS=1200
RAG_CHUNK_OVERLAP_TOKENS=80

RAG_DENSE_TOP_K=30
RAG_SPARSE_TOP_K=30
RAG_FUSION_TOP_K=20
RAG_FINAL_TOP_K=8
RAG_RRF_K=60

RAG_RERANKING_ENABLED=false
RAG_MAX_CONTEXT_TOKENS=8000

RAG_EMBEDDING_BATCH_SIZE=32
RAG_EMBEDDING_CONCURRENCY=2

RAG_MAX_RETRIEVAL_ROUNDS=3
RAG_RETRIEVAL_TIMEOUT_MS=10000

RAG_QUERY_CACHE_ENABLED=true
RAG_RETRIEVAL_CACHE_TTL_SECONDS=300
```

Validar todas as configurações na inicialização.

Credenciais deverão ser resolvidas através dos mecanismos definidos em `docs/SECURITY.md`.

---

## 78. Implementation Roadmap

### Phase 01 — Foundation

- Knowledge interface.
- Knowledge source catalog.
- Demo statistics.
- Initial contracts.
- Knowledge configuration.
- Empty states.

Não executar indexações corporativas reais.

### Phase 02 — Integration Engine

- Authorized resource discovery.
- Repository selection.
- Documentation selection.
- Synchronization contracts.
- Permission metadata.

### Phase 03 — Knowledge Engine

- PostgreSQL pgvector.
- Document ingestion.
- Repository ingestion.
- Structural parsing.
- Chunking.
- Embedding provider abstraction.
- Vector persistence.
- Full-text search.
- Incremental indexing.
- Permission synchronization.
- Hybrid retrieval.
- Citation metadata.

### Phase 04 — Project Knowledge Agent

- Context Builder.
- Grounded generation.
- Source citations.
- Conversation context.
- Retrieval evaluations.
- Token budgets.

### Phase 05 — Onboarding Agent

- Architecture retrieval.
- Documentation prioritization.
- Repository context.
- Setup knowledge.

### Phase 06 — Planning Agent

- Requirement retrieval.
- Business rule context.
- Work item context.
- Multi-source retrieval.

### Phase 07 — Impact Analyzer

- Static dependency extraction.
- Symbol relationships.
- Graph-enhanced retrieval.
- Change-aware context.

### Phase 08 — DevOps Agent

- Runbook retrieval.
- Operational tool context.
- OpenObserve correlation.
- Infrastructure knowledge.

### Phase 09 — Multi-Agent Orchestration

- Agentic RAG.
- Iterative retrieval.
- Shared context contracts.
- LangGraph checkpoints.
- Multi-agent context coordination.

### Phase 10 — Production Readiness

- Security hardening.
- Evaluation automation.
- Performance optimization.
- Cost governance.
- Backup and recovery.
- Retention validation.
- Corporate approval.

---

## 79. First MVP Scope

O primeiro MVP deverá conter:

- One authorized Git provider.
- One authorized documentation source.
- TypeScript and Markdown parsing.
- Structural chunking.
- Embedding provider abstraction.
- PostgreSQL and pgvector.
- Full-text search.
- Hybrid retrieval.
- Authorization filtering.
- Context assembly.
- Source citations.
- Project Knowledge Agent.
- Basic evaluation dataset.
- Token and cost tracking.

### Explicitly Out of Scope

- Dedicated graph database.
- Dedicated vector database.
- Fine-tuning.
- Autonomous multi-agent loops.
- Unrestricted MCP discovery.
- Large-scale historical log indexing.
- Automatic production remediation.
- Unapproved corporate data ingestion.

---

## 80. RAG Definition of Done

- [ ] Authorized knowledge sources implemented.
- [ ] Content classification implemented.
- [ ] Secret detection implemented.
- [ ] Structural parsing implemented.
- [ ] Chunking implemented.
- [ ] Metadata enrichment implemented.
- [ ] Embedding abstraction implemented.
- [ ] Vector persistence implemented.
- [ ] Full-text search implemented.
- [ ] Hybrid retrieval implemented.
- [ ] Effective authorization implemented.
- [ ] Incremental indexing implemented.
- [ ] Permission revocation implemented.
- [ ] Context budgeting implemented.
- [ ] Citation validation implemented.
- [ ] Insufficient context handling implemented.
- [ ] Observability implemented.
- [ ] Cost tracking implemented.
- [ ] Relevant tests passed.
- [ ] Security tests passed.
- [ ] Evaluation baseline established.
- [ ] Documentation updated.
- [ ] Implementation status updated.

Nenhuma funcionalidade deverá ser marcada como concluída sem validação correspondente.

---

## 81. Official Documentation References

### LangChain.js

https://docs.langchain.com/

### LangGraph

https://docs.langchain.com/

### pgvector

https://github.com/pgvector/pgvector

### PostgreSQL

https://www.postgresql.org/docs/

### Prisma

https://www.prisma.io/docs/

### Tree-sitter

https://tree-sitter.github.io/tree-sitter/

### TypeScript

https://www.typescriptlang.org/docs/

### BullMQ

https://docs.bullmq.io/

### Langfuse

https://langfuse.com/docs

### OpenTelemetry

https://opentelemetry.io/docs/

### OpenObserve

https://openobserve.ai/docs/

### OpenAI Embeddings

https://platform.openai.com/docs/guides/embeddings

Consultar as versões oficiais e a compatibilidade dos componentes antes de implementar.

---

## 82. Claude Code Implementation Instructions

Antes de implementar qualquer componente do RAG Pipeline, o Claude Code deverá:

1. Read `CLAUDE.md`.
2. Read `PROJECT_SPEC.md`.
3. Read `AGENTS.md`.
4. Read `docs/ARCHITECTURE.md`.
5. Read `docs/SECURITY.md`.
6. Read `docs/DATA_MODEL.md`.
7. Read `docs/INTEGRATIONS.md`.
8. Read this document.
9. Read `docs/AI_AGENTS.md`, when available.
10. Read `docs/ROADMAP.md`.
11. Read `docs/IMPLEMENTATION_STATUS.md`.
12. Identify the authorized implementation phase.
13. Inspect existing contracts.
14. Confirm library compatibility.
15. Implement the smallest complete functional scope.
16. Implement relevant tests.
17. Execute validation commands.
18. Update documentation.
19. Update implementation status.
20. Report limitations and architectural decisions.

### Prohibited Actions

- Invent indexed knowledge.
- Invent source references.
- Invent embedding results.
- Invent evaluation metrics.
- Invent successful ingestion.
- Bypass authorization.
- Disable security checks.
- Index prohibited information.
- Send proprietary content to unapproved providers.
- Introduce unnecessary infrastructure.
- Mark incomplete features as completed.
- Advance to unauthorized phases.

---

## 83. Related Documents

- `PROJECT_SPEC.md`
- `CLAUDE.md`
- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/SECURITY.md`
- `docs/DATA_MODEL.md`
- `docs/INTEGRATIONS.md`
- `docs/AI_AGENTS.md`
- `docs/MCP_ARCHITECTURE.md`
- `docs/ROADMAP.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/TESTING.md`
- `docs/DEPLOYMENT.md`

---

## 84. Final Context Engineering Statement

O Knowledge Engine será a fundação contextual do Engineering AI Hub.

Sua responsabilidade será fornecer conhecimento corporativo autorizado, relevante, atualizado e rastreável para os agentes de inteligência artificial.

A qualidade das respostas dependerá diretamente da qualidade da recuperação, da organização do contexto, das permissões e das evidências disponíveis.

The model is not the source of truth.

Corporate evidence is the source of truth.

Retrieve only authorized knowledge.

Preserve source identity.

Prefer structural understanding.

Control context size.

Measure retrieval quality.

Validate citations.

Expose uncertainty.

Never invent corporate knowledge.

Security before retrieval.

Evidence before generation.