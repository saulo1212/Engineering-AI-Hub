# Engineering AI Hub — Data Model

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | Data Model |
| Version | 1.0.0 |
| Status | Proposed |
| Primary Database | PostgreSQL |
| Vector Database | pgvector |
| ORM | Prisma |
| Cache | Redis |
| Queue | BullMQ |
| Object Storage | S3 / MinIO |
| Architecture | Modular Monolith |
| Development Agent | Claude Code |

Este documento estabelece o modelo de dados oficial proposto para o Engineering AI Hub.

A implementação deverá ocorrer incrementalmente, respeitando as fases definidas no `docs/ROADMAP.md`.

Não implementar todas as entidades durante a Fase 01.

---

## 2. Data Architecture Objectives

O modelo de dados deverá garantir:

- Integridade referencial.
- Isolamento organizacional.
- Isolamento entre projetos.
- Controle de acesso granular.
- Escalabilidade.
- Rastreabilidade.
- Segurança.
- Persistência de conversas.
- Persistência de execuções dos agentes.
- Busca semântica.
- Busca textual.
- Indexação incremental.
- Análise de dependências.
- Controle de custos.
- Governança de inteligência artificial.
- Auditoria de operações.
- Extensibilidade.

---

## 3. Persistence Architecture

```mermaid
flowchart TB
    WEB["Next.js Application"]
    API["NestJS API"]
    WORKER["Background Worker"]

    DB["PostgreSQL"]
    VECTOR["pgvector"]
    REDIS["Redis"]
    QUEUE["BullMQ"]
    STORAGE["S3 / MinIO"]
    OBS["OpenObserve"]

    WEB --> API

    API --> DB
    API --> REDIS
    API --> QUEUE
    API --> STORAGE

    QUEUE --> WORKER

    WORKER --> DB
    WORKER --> VECTOR
    WORKER --> STORAGE

    DB --- VECTOR

    API --> OBS
    WORKER --> OBS
```

O PostgreSQL será a fonte primária de verdade para os dados persistentes da aplicação.

Redis não deverá ser utilizado como fonte definitiva de dados transacionais.

OpenObserve será utilizado para observabilidade e consultas operacionais, não como banco transacional da aplicação.

---

## 4. Database Design Principles

### Mandatory Rules

- Utilizar UUID como identificador primário.
- Utilizar timestamps em UTC.
- Utilizar `timestamptz` para datas relevantes.
- Utilizar nomes de modelos em PascalCase.
- Utilizar propriedades TypeScript em camelCase.
- Utilizar tabelas e colunas PostgreSQL em snake_case.
- Definir foreign keys explicitamente.
- Criar índices para consultas frequentes.
- Utilizar constraints para garantir integridade.
- Evitar relacionamentos polimórficos sem validação.
- Evitar JSONB para dados relacionais fundamentais.
- Utilizar JSONB para metadados flexíveis.
- Utilizar migrations versionadas.
- Preservar compatibilidade durante alterações de schema.
- Não armazenar credenciais em texto puro.
- Não armazenar dados de pacientes.
- Não duplicar dados sem necessidade.

---

## 5. Domain Organization

O modelo de dados será dividido nos seguintes domínios:

| Domain | Responsibility |
|---|---|
| Identity | Usuários e identidades |
| Organization | Organizações e memberships |
| Project | Projetos e configurações |
| Authorization | Roles e permissões |
| Integration | Conectores corporativos |
| Repository | Repositórios e referências |
| Knowledge | Documentos, chunks e embeddings |
| Agent | Configuração dos agentes |
| Conversation | Conversas e mensagens |
| Execution | Execuções e ferramentas |
| MCP | Servidores e ferramentas |
| Planning | Planos técnicos e tarefas |
| Impact | Dependências e análise de impacto |
| DevOps | Investigações operacionais |
| Governance | Aprovações e políticas |
| Usage | Tokens, custos e limites |
| Audit | Eventos de auditoria |
| Evaluation | Avaliações de inteligência artificial |

---

## 6. Core Entity Relationship Diagram

```mermaid
erDiagram
    ORGANIZATION ||--o{ ORGANIZATION_MEMBER : contains
    USER ||--o{ ORGANIZATION_MEMBER : joins

    ORGANIZATION ||--o{ PROJECT : owns
    PROJECT ||--o{ PROJECT_MEMBER : contains
    USER ||--o{ PROJECT_MEMBER : joins

    ORGANIZATION ||--o{ INTEGRATION : configures
    PROJECT ||--o{ PROJECT_INTEGRATION : enables
    INTEGRATION ||--o{ PROJECT_INTEGRATION : connects

    PROJECT ||--o{ REPOSITORY : contains
    PROJECT ||--o{ KNOWLEDGE_SOURCE : contains

    KNOWLEDGE_SOURCE ||--o{ DOCUMENT : provides
    DOCUMENT ||--o{ DOCUMENT_VERSION : versions
    DOCUMENT_VERSION ||--o{ DOCUMENT_CHUNK : splits
    DOCUMENT_CHUNK ||--o{ DOCUMENT_EMBEDDING : embeds

    AGENT ||--o{ PROJECT_AGENT : configures
    PROJECT ||--o{ PROJECT_AGENT : enables

    PROJECT ||--o{ CONVERSATION : contains
    USER ||--o{ CONVERSATION : creates

    CONVERSATION ||--o{ MESSAGE : contains
    MESSAGE ||--o{ MESSAGE_CITATION : references

    CONVERSATION ||--o{ AGENT_EXECUTION : executes
    AGENT ||--o{ AGENT_EXECUTION : processes

    AGENT_EXECUTION ||--o{ TOOL_EXECUTION : invokes
    AGENT_EXECUTION ||--o{ APPROVAL_REQUEST : requests
    AGENT_EXECUTION ||--o{ USAGE_RECORD : consumes

    ORGANIZATION ||--o{ AUDIT_EVENT : records
```

---

## 7. Identity Domain

### 7.1 User

Representa um usuário da plataforma.

| Field | Type | Constraint |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR(255) | Required |
| email | VARCHAR(320) | Required |
| avatarUrl | TEXT | Nullable |
| status | UserStatus | Required |
| lastLoginAt | TIMESTAMPTZ | Nullable |
| createdAt | TIMESTAMPTZ | Required |
| updatedAt | TIMESTAMPTZ | Required |
| deletedAt | TIMESTAMPTZ | Nullable |

### UserStatus

- ACTIVE
- INACTIVE
- SUSPENDED
- DELETED

O e-mail não deverá ser utilizado como identificador definitivo da identidade corporativa.

---

### 7.2 UserIdentity

Representa uma identidade autenticada por um provedor OIDC.

| Field | Type |
|---|---|
| id | UUID |
| userId | UUID |
| provider | VARCHAR |
| issuer | TEXT |
| subject | VARCHAR |
| tenantIdentifier | VARCHAR |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### Constraints

- Foreign key para User.
- Unique constraint em `issuer + subject`.

Provedores previstos:

- Microsoft Entra ID.
- Keycloak.
- Corporate OIDC.

Não armazenar senhas corporativas.

---

## 8. Organization Domain

### 8.1 Organization

Representa uma organização que utiliza a plataforma.

| Field | Type |
|---|---|
| id | UUID |
| name | VARCHAR(255) |
| slug | VARCHAR(120) |
| description | TEXT |
| logoUrl | TEXT |
| status | OrganizationStatus |
| settings | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |
| deletedAt | TIMESTAMPTZ |

### OrganizationStatus

- ACTIVE
- INACTIVE
- SUSPENDED

### Constraints

- Unique slug.
- Required name.

---

### 8.2 OrganizationMember

Relaciona usuários às organizações.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| userId | UUID |
| status | MembershipStatus |
| joinedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### Constraints

- Unique `organizationId + userId`.
- Foreign key para Organization.
- Foreign key para User.

---

## 9. Project Domain

### 9.1 Project

Representa um projeto de engenharia de software.

Exemplo de demonstração: Sites Diag.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| name | VARCHAR(255) |
| slug | VARCHAR(120) |
| description | TEXT |
| status | ProjectStatus |
| defaultBranch | VARCHAR |
| settings | JSONB |
| createdBy | UUID |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |
| deletedAt | TIMESTAMPTZ |

### ProjectStatus

- ACTIVE
- INACTIVE
- ARCHIVED

### Constraints

- Unique `organizationId + slug`.
- Foreign key para Organization.
- Foreign key para User.

---

### 9.2 ProjectMember

Representa o acesso de um usuário a um projeto.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| userId | UUID |
| status | MembershipStatus |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### MembershipStatus

- ACTIVE
- PENDING
- REVOKED

### Constraints

- Unique `projectId + userId`.
- O usuário deverá possuir membership organizacional válida.
- O projeto deverá pertencer à organização informada.

---

### 9.3 ProjectEnvironment

Representa os ambientes técnicos de um projeto.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| name | VARCHAR |
| slug | VARCHAR |
| type | EnvironmentType |
| description | TEXT |
| metadata | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### EnvironmentType

- LOCAL
- DEVELOPMENT
- TEST
- SANDBOX
- STAGING
- PRODUCTION

---

## 10. Authorization Domain

### 10.1 Role

Representa uma função de acesso.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID, nullable |
| name | VARCHAR |
| code | VARCHAR |
| description | TEXT |
| scope | RoleScope |
| isSystemRole | BOOLEAN |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### RoleScope

- ORGANIZATION
- PROJECT

### Default Roles

- ORGANIZATION_ADMIN
- PROJECT_ADMIN
- TECH_LEAD
- DEVELOPER
- DEVOPS_ENGINEER
- SECURITY_AUDITOR
- VIEWER

---

### 10.2 Permission

| Field | Type |
|---|---|
| id | UUID |
| code | VARCHAR |
| description | TEXT |
| category | VARCHAR |
| createdAt | TIMESTAMPTZ |

O campo `code` deverá possuir unique constraint.

Exemplos:

- project.read
- project.manage
- knowledge.read
- repository.index
- agent.execute
- integration.configure
- devops.logs.read
- approval.review
- audit.read

---

### 10.3 RolePermission

Relacionamento entre roles e permissões.

| Field | Type |
|---|---|
| roleId | UUID |
| permissionId | UUID |
| createdAt | TIMESTAMPTZ |

Primary key composta por `roleId + permissionId`.

---

### 10.4 OrganizationMemberRole

| Field | Type |
|---|---|
| organizationMemberId | UUID |
| roleId | UUID |
| createdAt | TIMESTAMPTZ |

---

### 10.5 ProjectMemberRole

| Field | Type |
|---|---|
| projectMemberId | UUID |
| roleId | UUID |
| createdAt | TIMESTAMPTZ |

A atribuição de roles deverá validar o escopo e a organização correspondente.

---

## 11. Integration Domain

### 11.1 Integration

Representa uma conexão corporativa configurada.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| provider | IntegrationProvider |
| name | VARCHAR |
| description | TEXT |
| baseUrl | TEXT |
| authenticationType | AuthenticationType |
| status | IntegrationStatus |
| configuration | JSONB |
| lastHealthCheckAt | TIMESTAMPTZ |
| createdBy | UUID |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |
| deletedAt | TIMESTAMPTZ |

### IntegrationProvider

- GITHUB
- GITLAB
- AZURE_DEVOPS
- JIRA
- CONFLUENCE
- KUBERNETES
- JENKINS
- OPENOBSERVE
- MICROSOFT_TEAMS
- SLACK
- CUSTOM

### IntegrationStatus

- NOT_CONFIGURED
- CONNECTING
- CONNECTED
- DISCONNECTED
- DEGRADED
- ERROR
- DISABLED

### AuthenticationType

- OAUTH2
- GITHUB_APP
- SERVICE_ACCOUNT
- API_TOKEN
- API_KEY
- CLIENT_CREDENTIALS
- WORKLOAD_IDENTITY

---

### 11.2 IntegrationCredential

Armazena referências para credenciais protegidas.

| Field | Type |
|---|---|
| id | UUID |
| integrationId | UUID |
| secretReference | TEXT |
| secretProvider | VARCHAR |
| expiresAt | TIMESTAMPTZ |
| rotatedAt | TIMESTAMPTZ |
| revokedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

Não armazenar access tokens, refresh tokens ou API keys diretamente nesta entidade.

Utilizar Secret Manager homologado.

---

### 11.3 ProjectIntegration

Relaciona integrações organizacionais aos projetos autorizados.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| integrationId | UUID |
| enabled | BOOLEAN |
| accessMode | IntegrationAccessMode |
| resourceScope | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### IntegrationAccessMode

- READ_ONLY
- APPROVAL_REQUIRED

Default: READ_ONLY.

`resourceScope` deverá seguir contratos validados por provider.

---

### 11.4 IntegrationResource

Representa um recurso descoberto através de uma integração.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| integrationId | UUID |
| externalId | VARCHAR |
| resourceType | VARCHAR |
| name | VARCHAR |
| externalUrl | TEXT |
| metadata | JSONB |
| lastDiscoveredAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### Examples

- Git repository.
- Jira project.
- Confluence space.
- Kubernetes namespace.
- Jenkins pipeline.
- OpenObserve stream.

A descoberta de um recurso não representa autorização automática de acesso.

---

### 11.5 IntegrationSyncRun

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| integrationId | UUID |
| syncType | SyncType |
| status | JobStatus |
| processedItems | INTEGER |
| failedItems | INTEGER |
| checkpoint | JSONB |
| errorSummary | TEXT |
| startedAt | TIMESTAMPTZ |
| completedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |

### SyncType

- FULL
- INCREMENTAL
- PERMISSIONS
- DISCOVERY

### JobStatus

- PENDING
- RUNNING
- COMPLETED
- FAILED
- CANCELLED
- PARTIAL

### 11.6 Implementation Notes (Phase 02, ADR-0026)

- **`Integration.lastErrorCode`** (`VARCHAR(64)`, acréscimo a §11.1): o `kind` do `ConnectorError` da última verificação com falha (por exemplo `authentication`). Nunca guarda mensagens do provedor.
- **Integridade por organização:** `ProjectIntegration`, `IntegrationResource`, `IntegrationSyncRun` e `Repository` usam FKs compostas (`organization_id`, `…_id`) para `projects` e `integrations`. Um projeto não pode ser vinculado a uma integração de outra organização.
- **Credenciais:**
  - Um índice único parcial (`integration_credentials_active_key`, em `revoked_at IS NULL`) garante no máximo uma credencial ativa por integração.
  - Uma CHECK limita `secret_reference` a um identificador (`[A-Za-z0-9_./:-]`, até 256 caracteres).
  - Rotação e revogação preenchem `revoked_at` e `rotated_at` e preservam o histórico.
- **Unicidade:**
  - `IntegrationResource`: `integrationId + resourceType + externalId`.
  - `Repository`: `projectId + integrationId + externalId`.
- **`IntegrationSyncRun.projectId`** é obrigatório: toda sincronização é disparada a partir de um projeto.
- **Status inicial:** a conexão é criada como `DISCONNECTED` (não verificada) e só passa a `CONNECTED` depois de um teste bem-sucedido.
- **Sincronização (ADR-0027):**
  - O índice único parcial `integration_sync_runs_active_key` (`project_id`, `integration_id`, em `status IN ('PENDING','RUNNING')`) permite no máximo uma execução ativa por projeto e integração.
  - A CHECK `integration_sync_runs_counts_check` impede contadores negativos.
  - `errorSummary` guarda apenas códigos: o `kind` do `ConnectorError`, `stale`, `enqueue_failed`, `connection_unavailable`, `attempt_timeout` ou `internal`.
  - `checkpoint`: `{ completedRepositoryIds, changedBranches, firstErrorCode }`, salvo a cada repositório para retomar retries.
- **`IntegrationResource` de repositórios Git:** `resourceType = git_repository` e `metadata` = `{ owner, name, fullName, description, defaultBranch, visibility, primaryLanguage, archived }`, validado na leitura (`gitRepositoryResourceMetadataSchema`). Uma descoberta completa remove os recursos que deixaram de ser visíveis.
- **Seleção:** `Repository` só é criado a partir de um recurso descoberto. Remover um repositório da seleção apaga o espelho (`repositories` e, em cascata, `repository_branches`), nunca dados do provedor.
- **`RepositoryBranch`:** espelha até 100 branches por repositório (HEAD e `isDefault`). Branches ausentes só são removidas quando a listagem está completa.

---

## 12. Repository Domain

### 12.1 Repository

Representa um repositório autorizado.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| integrationId | UUID |
| externalId | VARCHAR |
| name | VARCHAR |
| fullName | VARCHAR |
| description | TEXT |
| repositoryUrl | TEXT |
| defaultBranch | VARCHAR |
| primaryLanguage | VARCHAR |
| visibility | RepositoryVisibility |
| indexingEnabled | BOOLEAN |
| lastIndexedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### RepositoryVisibility

- PUBLIC
- INTERNAL
- PRIVATE

---

### 12.2 RepositoryBranch

| Field | Type |
|---|---|
| id | UUID |
| repositoryId | UUID |
| name | VARCHAR |
| headCommitSha | VARCHAR |
| isDefault | BOOLEAN |
| lastIndexedCommitSha | VARCHAR |
| lastIndexedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

Unique `repositoryId + name`.

---

### 12.3 RepositoryFile

Representa metadados de arquivos indexados.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| repositoryId | UUID |
| branchId | UUID |
| path | TEXT |
| language | VARCHAR |
| extension | VARCHAR |
| contentHash | VARCHAR |
| commitSha | VARCHAR |
| sizeBytes | BIGINT |
| indexingStatus | IndexingStatus |
| lastIndexedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |
| deletedAt | TIMESTAMPTZ |

### IndexingStatus

- PENDING
- PROCESSING
- INDEXED
- FAILED
- EXCLUDED
- REVOKED

Unique `branchId + path`.

O conteúdo indexável deverá ser persistido através do domínio Knowledge, evitando duplicação desnecessária.

---

## 13. Knowledge Domain

O Knowledge Engine será responsável pela persistência do contexto utilizado pelo RAG.

```mermaid
erDiagram
    PROJECT ||--o{ KNOWLEDGE_SOURCE : contains
    KNOWLEDGE_SOURCE ||--o{ DOCUMENT : provides
    DOCUMENT ||--o{ DOCUMENT_VERSION : versions
    DOCUMENT_VERSION ||--o{ DOCUMENT_CHUNK : splits
    DOCUMENT_CHUNK ||--o{ DOCUMENT_EMBEDDING : embeds
    EMBEDDING_MODEL ||--o{ DOCUMENT_EMBEDDING : generates
    DOCUMENT ||--o{ DOCUMENT_ACCESS_GRANT : authorizes
    KNOWLEDGE_SOURCE ||--o{ INDEXING_RUN : synchronizes
```

---

### 13.1 KnowledgeSource

Representa uma fonte de conhecimento autorizada.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| integrationId | UUID, nullable |
| repositoryId | UUID, nullable |
| type | KnowledgeSourceType |
| name | VARCHAR |
| description | TEXT |
| externalId | VARCHAR |
| sourceUrl | TEXT |
| status | KnowledgeSourceStatus |
| configuration | JSONB |
| lastSyncedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### KnowledgeSourceType

- GIT_REPOSITORY
- CONFLUENCE_SPACE
- JIRA_PROJECT
- MANUAL_DOCUMENT
- MARKDOWN
- PDF
- TECHNICAL_DOCUMENTATION
- API_SPECIFICATION
- RUNBOOK
- ARCHITECTURE_DOCUMENT

### KnowledgeSourceStatus

- ACTIVE
- PAUSED
- ERROR
- REVOKED

---

### 13.2 Document

Representa uma unidade lógica de conhecimento.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| sourceId | UUID |
| externalId | VARCHAR |
| title | TEXT |
| path | TEXT |
| sourceUrl | TEXT |
| mimeType | VARCHAR |
| language | VARCHAR |
| classification | DataClassification |
| status | DocumentStatus |
| permissionVersion | BIGINT |
| metadata | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |
| deletedAt | TIMESTAMPTZ |

### DataClassification

- PUBLIC
- INTERNAL
- CONFIDENTIAL
- RESTRICTED

### DocumentStatus

- PENDING
- ACTIVE
- FAILED
- REVOKED
- DELETED

### Examples

- Source code file.
- README.
- Architecture document.
- Business rule.
- Jira issue.
- Confluence page.
- OpenAPI specification.

---

### 13.3 DocumentVersion

Representa uma versão imutável do documento.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| documentId | UUID |
| version | INTEGER |
| externalVersion | VARCHAR |
| contentHash | VARCHAR |
| storageKey | TEXT |
| commitSha | VARCHAR |
| branchName | VARCHAR |
| sizeBytes | BIGINT |
| tokenCount | INTEGER |
| isCurrent | BOOLEAN |
| createdAt | TIMESTAMPTZ |

### Constraints

- Unique `documentId + version`.
- Apenas uma versão atual por documento.
- Hash para identificação de conteúdo alterado.

Utilizar partial unique index para garantir uma única versão atual.

Versões anteriores somente poderão ser consultadas quando autorizadas.

---

### 13.4 DocumentChunk

Representa um fragmento de conteúdo utilizado na recuperação de contexto.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| documentVersionId | UUID |
| chunkIndex | INTEGER |
| content | TEXT |
| contentHash | VARCHAR |
| tokenCount | INTEGER |
| chunkType | ChunkType |
| startLine | INTEGER |
| endLine | INTEGER |
| startOffset | INTEGER |
| endOffset | INTEGER |
| symbolName | VARCHAR |
| symbolType | VARCHAR |
| metadata | JSONB |
| createdAt | TIMESTAMPTZ |

### ChunkType

- TEXT
- CODE
- CLASS
- FUNCTION
- METHOD
- INTERFACE
- CONFIGURATION
- API_CONTRACT
- DOCUMENT_SECTION

### Constraints

- Unique `documentVersionId + chunkIndex`.
- Token count maior ou igual a zero.
- Intervalos de linhas válidos.

O chunking deverá preservar contexto estrutural sempre que possível.

---

### 13.5 EmbeddingModel

Representa um modelo de embeddings registrado.

| Field | Type |
|---|---|
| id | UUID |
| provider | VARCHAR |
| modelName | VARCHAR |
| modelVersion | VARCHAR |
| dimensions | INTEGER |
| distanceMetric | DistanceMetric |
| enabled | BOOLEAN |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### DistanceMetric

- COSINE
- EUCLIDEAN
- INNER_PRODUCT

A dimensão e a métrica deverão ser compatíveis com o índice vetorial utilizado.

---

### 13.6 DocumentEmbedding

Representa o vetor semântico de um chunk.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| chunkId | UUID |
| embeddingModelId | UUID |
| embedding | VECTOR |
| contentHash | VARCHAR |
| createdAt | TIMESTAMPTZ |

### Constraints

- Unique `chunkId + embeddingModelId`.
- Dimensão compatível com EmbeddingModel.
- Isolamento por organização e projeto.

### Embedding Strategy

- Gerar embeddings somente após validação de segurança.
- Não gerar embeddings de conteúdo restrito.
- Reutilizar embeddings quando o conteúdo não for alterado.
- Identificar o modelo utilizado.
- Permitir reindexação durante mudanças de modelo.
- Não misturar vetores incompatíveis na mesma consulta.

---

### 13.7 DocumentAccessGrant

Representa permissões efetivas de acesso a documentos.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| documentId | UUID |
| principalType | PrincipalType |
| principalId | VARCHAR |
| effect | AccessEffect |
| permissionVersion | BIGINT |
| expiresAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### PrincipalType

- USER
- GROUP
- ROLE
- PROJECT

### AccessEffect

- ALLOW
- DENY

Regras explícitas de negação deverão prevalecer.

Grupos externos deverão ser resolvidos através de identidades corporativas confiáveis.

A ausência de autorização válida deverá resultar em acesso negado.

---

### 13.8 IndexingRun

Representa uma execução de indexação.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| sourceId | UUID |
| status | JobStatus |
| indexingType | SyncType |
| documentsProcessed | INTEGER |
| documentsFailed | INTEGER |
| chunksCreated | INTEGER |
| embeddingsCreated | INTEGER |
| checkpoint | JSONB |
| errorSummary | TEXT |
| startedAt | TIMESTAMPTZ |
| completedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |

---

## 14. RAG Storage Architecture

```mermaid
flowchart TD
    A["Authorized Source"]
    B["Document"]
    C["Document Version"]
    D["Classification and Sanitization"]
    E["Structural Chunking"]
    F["Document Chunks"]
    G["Embedding Provider"]
    H["pgvector"]
    I["PostgreSQL Full-Text Search"]
    J["Hybrid Retrieval"]
    K["Reranking"]
    L["Authorized Context"]
    M["LLM Response"]

    A --> B --> C --> D --> E --> F
    F --> G --> H
    F --> I
    H --> J
    I --> J
    J --> K --> L --> M
```

### Retrieval Strategy

1. Validar identidade do usuário.
2. Validar organização e projeto.
3. Resolver permissões de origem.
4. Aplicar filtros obrigatórios.
5. Executar busca vetorial.
6. Executar busca textual.
7. Combinar resultados.
8. Aplicar reranking quando configurado.
9. Revalidar permissões.
10. Construir contexto.
11. Gerar resposta com citações.

Utilizar Reciprocal Rank Fusion como estratégia inicial de combinação dos rankings.

---

## 15. PostgreSQL Vector Configuration

Habilitar pgvector através de migration versionada.

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

A dimensão abaixo é ilustrativa e deverá ser definida após a escolha do modelo de embeddings.

```sql
CREATE TABLE document_embeddings (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    project_id UUID NOT NULL,
    chunk_id UUID NOT NULL,
    embedding_model_id UUID NOT NULL,
    embedding VECTOR(1536) NOT NULL,
    content_hash VARCHAR(128) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_chunk_embedding_model
        UNIQUE (chunk_id, embedding_model_id),

    CONSTRAINT fk_embedding_chunk
        FOREIGN KEY (chunk_id)
        REFERENCES document_chunks(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_embedding_model
        FOREIGN KEY (embedding_model_id)
        REFERENCES embedding_models(id)
);
```

Este SQL representa uma referência conceitual, não uma migration completa.

A implementação final deverá incluir as constraints necessárias para garantir isolamento organizacional e de projeto.

### Vector Index

```sql
CREATE INDEX idx_document_embeddings_hnsw
ON document_embeddings
USING hnsw (embedding vector_cosine_ops);
```

### Scope Index

```sql
CREATE INDEX idx_document_embeddings_scope
ON document_embeddings (
    organization_id,
    project_id,
    embedding_model_id
);
```

### Important Considerations

- HNSW deverá ser validado com o volume real de dados.
- Utilizar busca exata quando apropriado para conjuntos pequenos.
- Validar recall e latência.
- Avaliar índices parciais ou particionamento quando necessário.
- Considerar as limitações de filtros em buscas aproximadas.
- Não recuperar resultados de projetos não autorizados.

---

## 16. Full-Text Search

Utilizar PostgreSQL Full-Text Search para busca lexical.

Exemplo conceitual:

```sql
ALTER TABLE document_chunks
ADD COLUMN search_vector TSVECTOR
GENERATED ALWAYS AS (
    to_tsvector('simple', coalesce(content, ''))
) STORED;
```

```sql
CREATE INDEX idx_document_chunks_search
ON document_chunks
USING GIN (search_vector);
```

Avaliar configurações linguísticas distintas para:

- Código-fonte.
- Documentação em português.
- Documentação em inglês.
- Identificadores técnicos.

A busca textual deverá complementar a busca vetorial.

---

## 17. Agent Domain

### 17.1 Agent

Representa um agente funcional disponível na plataforma.

| Field | Type |
|---|---|
| id | UUID |
| code | VARCHAR |
| name | VARCHAR |
| description | TEXT |
| type | AgentType |
| icon | VARCHAR |
| color | VARCHAR |
| enabled | BOOLEAN |
| configuration | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### AgentType

- PROJECT_KNOWLEDGE
- ONBOARDING
- PLANNING
- IMPACT_ANALYZER
- DEVOPS

O campo `code` deverá ser único.

---

### 17.2 ProjectAgent

Representa a configuração de um agente para um projeto.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| agentId | UUID |
| enabled | BOOLEAN |
| llmModelId | UUID |
| maxToolCalls | INTEGER |
| maxExecutionTimeMs | INTEGER |
| maxInputTokens | INTEGER |
| maxOutputTokens | INTEGER |
| configuration | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

Unique `projectId + agentId`.

Configurações específicas de projeto não poderão ampliar permissões definidas pela organização.

---

### 17.3 AgentPromptVersion

Representa uma versão controlada de prompt.

| Field | Type |
|---|---|
| id | UUID |
| agentId | UUID |
| version | INTEGER |
| systemPrompt | TEXT |
| promptHash | VARCHAR |
| status | PromptStatus |
| createdBy | UUID |
| approvedBy | UUID |
| approvedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |

### PromptStatus

- DRAFT
- IN_REVIEW
- APPROVED
- ACTIVE
- DEPRECATED

Prompts não deverão conter credenciais ou informações sensíveis desnecessárias.

---

## 18. Conversation Domain

### 18.1 Conversation

Representa uma conversa entre usuário e agentes.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| userId | UUID |
| defaultAgentId | UUID |
| title | VARCHAR |
| status | ConversationStatus |
| lastMessageAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |
| deletedAt | TIMESTAMPTZ |

### ConversationStatus

- ACTIVE
- ARCHIVED
- DELETED

Conversas serão privadas por padrão.

O compartilhamento deverá exigir funcionalidade e autorização específicas.

---

### 18.2 Message

Representa uma mensagem persistida.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| conversationId | UUID |
| agentId | UUID, nullable |
| executionId | UUID, nullable |
| parentMessageId | UUID, nullable |
| role | MessageRole |
| content | TEXT |
| contentFormat | VARCHAR |
| status | MessageStatus |
| sequence | BIGINT |
| metadata | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### MessageRole

- USER
- ASSISTANT
- TOOL

### MessageStatus

- PENDING
- STREAMING
- COMPLETED
- FAILED
- CANCELLED

### Constraints

- Unique `conversationId + sequence`.
- Parent message deverá pertencer à mesma conversa.
- Execution deverá pertencer ao mesmo projeto e conversa.

---

### 18.3 MessageCitation

Representa uma referência utilizada na resposta.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| messageId | UUID |
| documentId | UUID, nullable |
| documentVersionId | UUID, nullable |
| chunkId | UUID, nullable |
| toolExecutionId | UUID, nullable |
| sourceType | CitationSourceType |
| title | TEXT |
| sourceUrl | TEXT |
| commitSha | VARCHAR |
| startLine | INTEGER |
| endLine | INTEGER |
| relevanceScore | DOUBLE PRECISION |
| createdAt | TIMESTAMPTZ |

### CitationSourceType

- SOURCE_CODE
- DOCUMENTATION
- JIRA
- CONFLUENCE
- LOG
- METRIC
- TRACE
- PIPELINE
- KUBERNETES
- OTHER

Citações deverão ser revalidadas antes de serem exibidas.

Não revelar títulos, URLs ou trechos de fontes cujo acesso foi revogado.

---

### 18.4 MessageFeedback

| Field | Type |
|---|---|
| id | UUID |
| messageId | UUID |
| userId | UUID |
| rating | FeedbackRating |
| comment | TEXT |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### FeedbackRating

- POSITIVE
- NEGATIVE

Unique `messageId + userId`.

---

### 18.5 ConversationSummary

Representa um resumo autorizado para otimização de contexto.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| conversationId | UUID |
| summary | TEXT |
| lastMessageSequence | BIGINT |
| tokenCount | INTEGER |
| permissionVersion | BIGINT |
| createdAt | TIMESTAMPTZ |

Resumos deverão respeitar as permissões e políticas de retenção das mensagens originais.

---

## 19. Agent Execution Domain

```mermaid
erDiagram
    CONVERSATION ||--o{ AGENT_EXECUTION : contains
    AGENT ||--o{ AGENT_EXECUTION : performs
    AGENT_EXECUTION ||--o{ EXECUTION_STEP : contains
    AGENT_EXECUTION ||--o{ TOOL_EXECUTION : invokes
    AGENT_EXECUTION ||--o{ USAGE_RECORD : consumes
    AGENT_EXECUTION ||--o{ APPROVAL_REQUEST : requests
    AGENT_EXECUTION ||--o{ EXECUTION_ARTIFACT : generates
```

---

### 19.1 AgentExecution

Representa uma execução individual de agente.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| conversationId | UUID |
| agentId | UUID |
| userId | UUID |
| llmModelId | UUID |
| promptVersionId | UUID |
| parentExecutionId | UUID, nullable |
| status | ExecutionStatus |
| correlationId | VARCHAR |
| idempotencyKey | VARCHAR |
| inputTokens | BIGINT |
| outputTokens | BIGINT |
| totalToolCalls | INTEGER |
| durationMs | BIGINT |
| errorCode | VARCHAR |
| errorSummary | TEXT |
| startedAt | TIMESTAMPTZ |
| completedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |

### ExecutionStatus

- QUEUED
- RUNNING
- WAITING_APPROVAL
- COMPLETED
- FAILED
- CANCELLED
- TIMED_OUT
- BLOCKED

---

### 19.2 ExecutionStep

Representa uma etapa observável de workflow.

| Field | Type |
|---|---|
| id | UUID |
| executionId | UUID |
| stepIndex | INTEGER |
| stepType | ExecutionStepType |
| name | VARCHAR |
| status | ExecutionStatus |
| durationMs | BIGINT |
| metadata | JSONB |
| startedAt | TIMESTAMPTZ |
| completedAt | TIMESTAMPTZ |

### ExecutionStepType

- CONTEXT_BUILDING
- RETRIEVAL
- RERANKING
- LLM_REQUEST
- TOOL_CALL
- VALIDATION
- APPROVAL
- RESPONSE_GENERATION

Persistir somente informações operacionais necessárias.

Não exigir armazenamento de raciocínio interno privado dos modelos.

---

### 19.3 ToolExecution

Representa a execução controlada de uma ferramenta.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| executionId | UUID |
| toolId | UUID |
| integrationId | UUID, nullable |
| status | ExecutionStatus |
| riskLevel | ToolRiskLevel |
| inputHash | VARCHAR |
| sanitizedInput | JSONB |
| resultSummary | TEXT |
| resultStorageKey | TEXT |
| durationMs | BIGINT |
| errorCode | VARCHAR |
| startedAt | TIMESTAMPTZ |
| completedAt | TIMESTAMPTZ |

Não persistir indiscriminadamente resultados completos das ferramentas.

---

### 19.4 ExecutionArtifact

Representa um artefato produzido por um agente.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| executionId | UUID |
| type | ArtifactType |
| title | VARCHAR |
| mimeType | VARCHAR |
| storageKey | TEXT |
| contentHash | VARCHAR |
| sizeBytes | BIGINT |
| expiresAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |

### ArtifactType

- MARKDOWN
- TECHNICAL_PLAN
- ARCHITECTURE_DIAGRAM
- IMPACT_REPORT
- INCIDENT_REPORT
- ONBOARDING_GUIDE
- JSON
- PDF

---

### 19.5 WorkflowCheckpoint

Representa o estado persistido de um workflow interrompido ou aguardando aprovação.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| executionId | UUID |
| threadId | VARCHAR |
| checkpointId | VARCHAR |
| checkpointReference | TEXT |
| status | ExecutionStatus |
| expiresAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |

Utilizar mecanismos de checkpoint compatíveis com LangGraph.

Não duplicar o armazenamento nativo do framework sem necessidade.

Revalidar permissões antes de retomar uma execução.

---

## 20. LLM Provider Domain

### 20.1 LLMProvider

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| providerType | LLMProviderType |
| name | VARCHAR |
| baseUrl | TEXT |
| secretReference | TEXT |
| approvalStatus | ApprovalStatus |
| enabled | BOOLEAN |
| configuration | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### LLMProviderType

- OPENAI
- AZURE_OPENAI
- ANTHROPIC
- GOOGLE_GEMINI
- LOCAL
- CUSTOM

---

### 20.2 LLMModel

| Field | Type |
|---|---|
| id | UUID |
| providerId | UUID |
| modelIdentifier | VARCHAR |
| displayName | VARCHAR |
| contextWindow | INTEGER |
| maxOutputTokens | INTEGER |
| supportsStreaming | BOOLEAN |
| supportsToolCalling | BOOLEAN |
| supportsStructuredOutput | BOOLEAN |
| enabled | BOOLEAN |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

---

### 20.3 ModelPricing

Representa o preço versionado de um modelo.

| Field | Type |
|---|---|
| id | UUID |
| modelId | UUID |
| currency | VARCHAR(3) |
| inputPricePerMillion | DECIMAL |
| outputPricePerMillion | DECIMAL |
| cachedInputPricePerMillion | DECIMAL |
| effectiveFrom | TIMESTAMPTZ |
| effectiveUntil | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |

Não utilizar FLOAT para valores monetários.

Preservar preços históricos para cálculos de custos anteriores.

---

## 21. MCP Domain

### 21.1 MCPServer

Representa um servidor MCP homologado.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| name | VARCHAR |
| description | TEXT |
| transport | MCPTransport |
| endpoint | TEXT |
| secretReference | TEXT |
| status | MCPServerStatus |
| configuration | JSONB |
| approvedBy | UUID |
| approvedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### MCPTransport

- STDIO
- STREAMABLE_HTTP

### MCPServerStatus

- PENDING_APPROVAL
- ACTIVE
- DISABLED
- ERROR

Não permitir configuração arbitrária de comandos executáveis através da interface.

---

### 21.2 ToolDefinition

Representa uma ferramenta registrada.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID, nullable |
| mcpServerId | UUID, nullable |
| integrationProvider | IntegrationProvider, nullable |
| code | VARCHAR |
| name | VARCHAR |
| description | TEXT |
| source | ToolSource |
| inputSchema | JSONB |
| outputSchema | JSONB |
| schemaHash | VARCHAR |
| riskLevel | ToolRiskLevel |
| requiresApproval | BOOLEAN |
| enabled | BOOLEAN |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### ToolSource

- INTERNAL
- CONNECTOR
- MCP

### ToolRiskLevel

- L0
- L1
- L2
- L3
- L4

---

### 21.3 AgentToolPermission

| Field | Type |
|---|---|
| id | UUID |
| agentId | UUID |
| toolId | UUID |
| enabled | BOOLEAN |
| requiresApproval | BOOLEAN |
| configuration | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

Unique `agentId + toolId`.

---

### 21.4 ProjectToolPolicy

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| toolId | UUID |
| enabled | BOOLEAN |
| requiresApproval | BOOLEAN |
| maxCallsPerExecution | INTEGER |
| resourceScope | JSONB |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

A política efetiva deverá respeitar a configuração mais restritiva entre organização, projeto, agente e usuário.

---

## 22. Planning Agent Domain

### 22.1 TechnicalPlan

Representa um plano técnico produzido pelo Planning Agent.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| executionId | UUID |
| createdBy | UUID |
| title | VARCHAR |
| requirement | TEXT |
| summary | TEXT |
| technicalApproach | TEXT |
| assumptions | JSONB |
| risks | JSONB |
| status | TechnicalPlanStatus |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### TechnicalPlanStatus

- DRAFT
- IN_REVIEW
- APPROVED
- REJECTED
- PUBLISHED
- ARCHIVED

---

### 22.2 TechnicalPlanTask

| Field | Type |
|---|---|
| id | UUID |
| planId | UUID |
| parentTaskId | UUID, nullable |
| title | VARCHAR |
| description | TEXT |
| acceptanceCriteria | JSONB |
| testingStrategy | TEXT |
| estimatedEffort | VARCHAR |
| priority | TaskPriority |
| sequence | INTEGER |
| externalIssueId | VARCHAR |
| externalIssueUrl | TEXT |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### TaskPriority

- LOW
- MEDIUM
- HIGH
- CRITICAL

---

### 22.3 TechnicalPlanTaskDependency

| Field | Type |
|---|---|
| taskId | UUID |
| dependsOnTaskId | UUID |
| createdAt | TIMESTAMPTZ |

Impedir autorreferências e dependências circulares.

---

## 23. Onboarding Agent Domain

### 23.1 OnboardingGuide

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| executionId | UUID |
| title | VARCHAR |
| description | TEXT |
| version | INTEGER |
| status | GuideStatus |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### GuideStatus

- DRAFT
- ACTIVE
- ARCHIVED

---

### 23.2 OnboardingStep

| Field | Type |
|---|---|
| id | UUID |
| guideId | UUID |
| title | VARCHAR |
| description | TEXT |
| content | TEXT |
| sequence | INTEGER |
| required | BOOLEAN |
| createdAt | TIMESTAMPTZ |

---

### 23.3 UserOnboardingProgress

| Field | Type |
|---|---|
| id | UUID |
| userId | UUID |
| guideId | UUID |
| stepId | UUID |
| completed | BOOLEAN |
| completedAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

Unique `userId + stepId`.

---

## 24. Impact Analyzer Domain

O Impact Analyzer utilizará inicialmente PostgreSQL para representar o grafo de dependências.

Não introduzir um banco de grafos dedicado antes de existir necessidade comprovada.

```mermaid
erDiagram
    PROJECT ||--o{ DEPENDENCY_SNAPSHOT : contains
    DEPENDENCY_SNAPSHOT ||--o{ DEPENDENCY_NODE : contains
    DEPENDENCY_SNAPSHOT ||--o{ DEPENDENCY_EDGE : contains
    DEPENDENCY_NODE ||--o{ DEPENDENCY_EDGE : source
    DEPENDENCY_NODE ||--o{ DEPENDENCY_EDGE : target
    PROJECT ||--o{ IMPACT_ANALYSIS : analyzes
    IMPACT_ANALYSIS ||--o{ IMPACT_FINDING : identifies
```

---

### 24.1 DependencySnapshot

Representa uma versão do grafo de dependências.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| repositoryId | UUID |
| branchName | VARCHAR |
| commitSha | VARCHAR |
| analyzerVersion | VARCHAR |
| status | JobStatus |
| createdAt | TIMESTAMPTZ |

---

### 24.2 DependencyNode

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| snapshotId | UUID |
| repositoryFileId | UUID, nullable |
| nodeType | DependencyNodeType |
| name | VARCHAR |
| qualifiedName | TEXT |
| path | TEXT |
| startLine | INTEGER |
| endLine | INTEGER |
| metadata | JSONB |
| createdAt | TIMESTAMPTZ |

### DependencyNodeType

- APPLICATION
- SERVICE
- MODULE
- FILE
- CLASS
- FUNCTION
- METHOD
- COMPONENT
- API_ENDPOINT
- DATABASE_TABLE
- EXTERNAL_SERVICE
- QUEUE
- EVENT
- CONFIGURATION

---

### 24.3 DependencyEdge

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| snapshotId | UUID |
| sourceNodeId | UUID |
| targetNodeId | UUID |
| relationshipType | DependencyRelationship |
| confidence | DOUBLE PRECISION |
| evidence | JSONB |
| createdAt | TIMESTAMPTZ |

### DependencyRelationship

- IMPORTS
- CALLS
- DEPENDS_ON
- EXTENDS
- IMPLEMENTS
- READS
- WRITES
- PUBLISHES
- CONSUMES
- EXPOSES
- USES
- REFERENCES

Source e target deverão pertencer ao mesmo snapshot.

Relacionamentos inferidos deverão ser diferenciados de relacionamentos confirmados por análise estática.

---

### 24.4 ImpactAnalysis

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| executionId | UUID |
| snapshotId | UUID |
| title | VARCHAR |
| changeDescription | TEXT |
| summary | TEXT |
| riskLevel | ImpactRiskLevel |
| status | JobStatus |
| createdAt | TIMESTAMPTZ |
| completedAt | TIMESTAMPTZ |

### ImpactRiskLevel

- LOW
- MEDIUM
- HIGH
- CRITICAL
- UNKNOWN

---

### 24.5 ImpactFinding

| Field | Type |
|---|---|
| id | UUID |
| analysisId | UUID |
| dependencyNodeId | UUID, nullable |
| findingType | VARCHAR |
| title | VARCHAR |
| description | TEXT |
| severity | ImpactRiskLevel |
| confidence | DOUBLE PRECISION |
| evidence | JSONB |
| recommendation | TEXT |
| createdAt | TIMESTAMPTZ |

---

## 25. DevOps Agent Domain

O DevOps Agent deverá consultar informações operacionais diretamente nas fontes autorizadas.

Não replicar indiscriminadamente logs, métricas e traces no PostgreSQL.

### 25.1 DevOpsInvestigation

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| environmentId | UUID |
| executionId | UUID |
| title | VARCHAR |
| description | TEXT |
| status | InvestigationStatus |
| severity | IncidentSeverity |
| timeRangeStart | TIMESTAMPTZ |
| timeRangeEnd | TIMESTAMPTZ |
| summary | TEXT |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### InvestigationStatus

- OPEN
- INVESTIGATING
- CONCLUDED
- ARCHIVED

### IncidentSeverity

- UNKNOWN
- LOW
- MEDIUM
- HIGH
- CRITICAL

---

### 25.2 OperationalEvidence

Representa uma evidência operacional sanitizada.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| investigationId | UUID |
| integrationId | UUID |
| toolExecutionId | UUID |
| evidenceType | OperationalEvidenceType |
| sourceReference | TEXT |
| sourceUrl | TEXT |
| summary | TEXT |
| observedAt | TIMESTAMPTZ |
| metadata | JSONB |
| expiresAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |

### OperationalEvidenceType

- LOG
- METRIC
- TRACE
- KUBERNETES_EVENT
- PIPELINE
- DEPLOYMENT
- COMMIT
- HEALTH_CHECK

---

### 25.3 InvestigationHypothesis

| Field | Type |
|---|---|
| id | UUID |
| investigationId | UUID |
| description | TEXT |
| confidence | DOUBLE PRECISION |
| status | HypothesisStatus |
| recommendation | TEXT |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### HypothesisStatus

- PROPOSED
- SUPPORTED
- REJECTED
- CONFIRMED_BY_HUMAN

Uma hipótese gerada pelo LLM não deverá ser considerada automaticamente uma causa raiz confirmada.

---

### 25.4 HypothesisEvidence

| Field | Type |
|---|---|
| hypothesisId | UUID |
| evidenceId | UUID |
| relationship | VARCHAR |
| createdAt | TIMESTAMPTZ |

---

## 26. Governance Domain

### 26.1 ApprovalRequest

Representa uma solicitação de aprovação humana.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| executionId | UUID |
| requestedBy | UUID |
| toolId | UUID |
| integrationId | UUID |
| operation | VARCHAR |
| targetResource | TEXT |
| sanitizedPayload | JSONB |
| payloadHash | VARCHAR |
| riskLevel | ToolRiskLevel |
| status | ApprovalStatus |
| expiresAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### ApprovalStatus

- PENDING
- APPROVED
- REJECTED
- EXPIRED
- CANCELLED
- CONSUMED

A aprovação deverá estar vinculada aos parâmetros exatos da operação.

---

### 26.2 ApprovalDecision

| Field | Type |
|---|---|
| id | UUID |
| approvalRequestId | UUID |
| decidedBy | UUID |
| decision | ApprovalDecisionType |
| reason | TEXT |
| createdAt | TIMESTAMPTZ |

### ApprovalDecisionType

- APPROVE
- REJECT

A execução deverá verificar:

- Aprovação válida.
- Aprovação não expirada.
- Hash correspondente.
- Permissões atuais.
- Política de risco.
- Aprovação ainda não consumida.

---

### 26.3 SecurityPolicy

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID, nullable |
| code | VARCHAR |
| name | VARCHAR |
| version | INTEGER |
| configuration | JSONB |
| enabled | BOOLEAN |
| createdBy | UUID |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

Exemplos:

- Approved LLM providers.
- Data classification rules.
- Tool execution restrictions.
- Retention policies.
- Network destination allowlists.

---

### 26.4 EmergencyControl

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID, nullable |
| targetType | VARCHAR |
| targetId | UUID, nullable |
| enabled | BOOLEAN |
| reason | TEXT |
| updatedBy | UUID |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

Representa controles administrativos de interrupção de operações.

---

## 27. Usage and Cost Domain

### 27.1 UsageRecord

Representa uma unidade de consumo de inteligência artificial.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| userId | UUID |
| executionId | UUID, nullable |
| modelId | UUID, nullable |
| pricingId | UUID, nullable |
| usageType | UsageType |
| inputTokens | BIGINT |
| outputTokens | BIGINT |
| cachedInputTokens | BIGINT |
| embeddingTokens | BIGINT |
| estimatedCost | DECIMAL(20,8) |
| actualCost | DECIMAL(20,8), nullable |
| currency | VARCHAR(3) |
| providerRequestId | VARCHAR |
| createdAt | TIMESTAMPTZ |

### UsageType

- CHAT_COMPLETION
- EMBEDDING
- RERANKING
- EVALUATION
- TOOL_EXECUTION

Custos estimados deverão ser diferenciados dos valores efetivamente informados pelo fornecedor.

---

### 27.2 UsageBudget

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID, nullable |
| userId | UUID, nullable |
| period | BudgetPeriod |
| currency | VARCHAR(3) |
| maximumCost | DECIMAL(20,8) |
| maximumTokens | BIGINT |
| enabled | BOOLEAN |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### BudgetPeriod

- DAILY
- WEEKLY
- MONTHLY

---

### 27.3 BudgetReservation

| Field | Type |
|---|---|
| id | UUID |
| budgetId | UUID |
| executionId | UUID |
| reservedCost | DECIMAL(20,8) |
| reservedTokens | BIGINT |
| status | ReservationStatus |
| expiresAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

### ReservationStatus

- RESERVED
- CONSUMED
- RELEASED
- EXPIRED

Reservas deverão ser realizadas atomicamente para evitar ultrapassar limites durante execuções concorrentes.

---

## 28. Audit Domain

### 28.1 AuditEvent

Representa uma operação auditável.

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID, nullable |
| userId | UUID, nullable |
| executionId | UUID, nullable |
| action | VARCHAR |
| resourceType | VARCHAR |
| resourceId | UUID, nullable |
| result | AuditResult |
| correlationId | VARCHAR |
| metadata | JSONB |
| createdAt | TIMESTAMPTZ |

### AuditResult

- SUCCESS
- DENIED
- FAILURE

### Auditable Events

- Authentication.
- Authorization denied.
- Integration configuration.
- Repository indexing.
- Document access.
- Agent execution.
- Tool execution.
- Approval decision.
- Data deletion.
- Security policy modification.
- Administrative operations.

Eventos deverão possuir armazenamento orientado a append.

Não registrar credenciais, conteúdo clínico ou prompts sensíveis completos.

#### Desvios implementados (Fase 01 — migration `20261204000000_init_identity_organization_rbac`)

| Campo | Especificado | Implementado | Justificativa |
|---|---|---|---|
| organizationId | UUID | UUID, **nullable** | Eventos de autenticação (ex.: login de desenvolvimento com e-mail inexistente) ocorrem antes de existir contexto organizacional |
| resourceId | UUID, nullable | **VARCHAR(128)**, nullable | Preparação para recursos externos sem UUID (ex.: IDs de jobs BullMQ, identificadores de provedores na Fase 02). Hoje só se gravam UUIDs (sessão, projeto) e nenhum dado pessoal: tentativas de login com falha não registram o e-mail informado |

O append-only é aplicado no banco: um trigger rejeita `UPDATE` e `DELETE` em `audit_events`. Há índices em `(organization_id, created_at)` e `(user_id, created_at)`.

---

## 29. Evaluation Domain

### 29.1 EvaluationDataset

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID |
| name | VARCHAR |
| description | TEXT |
| version | INTEGER |
| createdAt | TIMESTAMPTZ |
| updatedAt | TIMESTAMPTZ |

---

### 29.2 EvaluationCase

| Field | Type |
|---|---|
| id | UUID |
| datasetId | UUID |
| agentType | AgentType |
| input | TEXT |
| expectedOutput | TEXT |
| expectedSources | JSONB |
| evaluationCriteria | JSONB |
| createdAt | TIMESTAMPTZ |

---

### 29.3 EvaluationRun

| Field | Type |
|---|---|
| id | UUID |
| datasetId | UUID |
| agentId | UUID |
| modelId | UUID |
| promptVersionId | UUID |
| status | JobStatus |
| startedAt | TIMESTAMPTZ |
| completedAt | TIMESTAMPTZ |

---

### 29.4 EvaluationResult

| Field | Type |
|---|---|
| id | UUID |
| evaluationRunId | UUID |
| evaluationCaseId | UUID |
| executionId | UUID |
| relevanceScore | DOUBLE PRECISION |
| faithfulnessScore | DOUBLE PRECISION |
| citationScore | DOUBLE PRECISION |
| correctnessScore | DOUBLE PRECISION |
| latencyMs | BIGINT |
| passed | BOOLEAN |
| metadata | JSONB |
| createdAt | TIMESTAMPTZ |

As métricas deverão possuir critérios documentados e versionados.

Utilizar Langfuse para observabilidade e avaliações quando homologado.

---

## 30. Redis Data Model

Redis será utilizado para dados temporários e processamento assíncrono.

### Key Naming Convention

```text
eah:{environment}:{organizationId}:{projectId}:{resource}:{identifier}
```

### Proposed Key Patterns

```text
eah:dev:org-1:project-1:agent:execution-1

eah:dev:org-1:project-1:integration:health

eah:dev:org-1:project-1:knowledge:retrieval-cache

eah:dev:org-1:project-1:repository:index-lock

eah:dev:org-1:project-1:usage:rate-limit
```

### Cache Categories

| Category | Initial TTL |
|---|---|
| Integration health | 60 seconds |
| Repository metadata | 300 seconds |
| Permission cache | 60 seconds |
| Retrieval cache | 300 seconds |
| Temporary execution state | 900 seconds |
| Rate limiting | According to policy |

Os valores são propostas iniciais.

Caches de permissões deverão possuir invalidação imediata quando houver revogação de acesso.

### Distributed Locks

Utilizar locks para:

- Repository indexing.
- Source synchronization.
- Embedding generation.
- Integration synchronization.

Locks deverão possuir:

- Unique ownership token.
- Expiration.
- Safe release.
- Recovery strategy.

---

## 31. BullMQ Queue Model

### Proposed Queues

| Queue | Responsibility |
|---|---|
| integration-sync | Sincronização de integrações |
| repository-indexing | Indexação de repositórios |
| document-ingestion | Processamento de documentos |
| embedding-generation | Geração de embeddings |
| permission-sync | Sincronização de permissões |
| dependency-analysis | Análise estática |
| agent-execution | Execução assíncrona de agentes |
| evaluation | Avaliações de IA |
| cleanup | Limpeza e retenção |

### Job Contract

```typescript
export interface BaseJobPayload {
  jobId: string;
  organizationId: string;
  projectId: string;
  requestedBy: string;
  correlationId: string;
  idempotencyKey: string;
  createdAt: string;
}
```

### Mandatory Rules

- Validar autorização antes do processamento.
- Revalidar permissões durante operações sensíveis.
- Utilizar payloads pequenos.
- Não incluir credenciais.
- Não incluir documentos completos.
- Implementar idempotência.
- Configurar retries.
- Configurar exponential backoff.
- Registrar falhas.
- Implementar cancelamento quando aplicável.

O estado definitivo das operações deverá ser persistido no PostgreSQL.

---

## 32. Object Storage Model

S3 ou MinIO será utilizado para armazenar artefatos autorizados.

### ObjectKey Structure

```text
organizations/{organizationId}/
  projects/{projectId}/
    documents/{documentId}/
      versions/{versionId}/
    artifacts/{artifactId}/
    exports/{exportId}/
    temporary/{executionId}/
```

### Storage Requirements

- Private buckets.
- Encryption at rest.
- Restricted access.
- Short-lived signed URLs.
- Object metadata.
- Content hashes.
- Lifecycle policies.
- Secure deletion.
- Access auditing.

Não utilizar URLs públicas permanentes.

O acesso deverá ser autorizado antes da emissão de URLs assinadas.

---

## 33. OpenObserve Data Strategy

OpenObserve será responsável pelo armazenamento operacional de:

- Application logs.
- Infrastructure logs.
- Metrics.
- Traces.
- Security telemetry.
- Agent execution telemetry.

### PostgreSQL Persistence

Persistir somente quando necessário:

- Investigation metadata.
- Sanitized evidence summaries.
- Source references.
- Query metadata.
- Correlation IDs.
- Trace IDs.
- Investigation results.

### Prohibited Strategy

Não replicar integralmente:

- Production logs.
- Complete traces.
- Raw operational streams.
- Sensitive payloads.

Não gerar embeddings indiscriminadamente de logs operacionais.

---

## 34. Index Strategy

### Core Indexes

| Table | Index |
|---|---|
| users | email |
| user_identities | issuer, subject |
| organization_members | organization_id, user_id |
| projects | organization_id, slug |
| project_members | project_id, user_id |
| integrations | organization_id, provider |
| repositories | project_id, external_id |
| repository_files | branch_id, path |
| knowledge_sources | project_id, status |
| documents | project_id, source_id, status |
| document_versions | document_id, version |
| document_chunks | document_version_id, chunk_index |
| document_embeddings | organization_id, project_id, embedding_model_id |
| document_embeddings | HNSW vector index |
| document_chunks | GIN full-text index |
| conversations | project_id, user_id, updated_at |
| messages | conversation_id, sequence |
| agent_executions | project_id, status, created_at |
| tool_executions | execution_id, status |
| dependency_nodes | snapshot_id, qualified_name |
| dependency_edges | source_node_id |
| dependency_edges | target_node_id |
| usage_records | project_id, created_at |
| approval_requests | project_id, status, expires_at |
| audit_events | organization_id, created_at |

Criar índices com base nos padrões reais de consulta.

Validar planos de execução utilizando EXPLAIN ANALYZE em ambientes autorizados.

---

## 35. Multi-Tenant Isolation

Todas as entidades de domínio deverão possuir escopo organizacional e, quando aplicável, escopo de projeto.

### Mandatory Isolation

- organizationId.
- projectId.
- Resource ownership.
- Source permissions.
- User authorization.

### Referential Integrity

Relacionamentos entre entidades de projetos deverão utilizar constraints que impeçam referências cruzadas entre organizações ou projetos.

Quando necessário, utilizar foreign keys compostas.

Exemplo conceitual:

```sql
ALTER TABLE projects
ADD CONSTRAINT uq_projects_organization_id
UNIQUE (organization_id, id);
```

```sql
ALTER TABLE conversations
ADD CONSTRAINT fk_conversation_project_scope
FOREIGN KEY (organization_id, project_id)
REFERENCES projects (organization_id, id);
```

Não confiar somente em filtros implementados pela interface.

---

## 36. Row-Level Security

Avaliar PostgreSQL RLS como camada adicional de isolamento.

Exemplo conceitual:

```sql
ALTER TABLE documents
ENABLE ROW LEVEL SECURITY;
```

```sql
CREATE POLICY documents_scope_policy
ON documents
USING (
    organization_id =
        NULLIF(
            current_setting('app.organization_id', true),
            ''
        )::uuid
    AND
    project_id =
        NULLIF(
            current_setting('app.project_id', true),
            ''
        )::uuid
)
WITH CHECK (
    organization_id =
        NULLIF(
            current_setting('app.organization_id', true),
            ''
        )::uuid
    AND
    project_id =
        NULLIF(
            current_setting('app.project_id', true),
            ''
        )::uuid
);
```

### Implementation Requirements

- Configurar contexto dentro de transações.
- Utilizar configurações locais à transação.
- Validar comportamento com connection pooling.
- Separar usuários de migrations e runtime.
- Impedir bypass indevido de RLS.
- Testar ausência de contexto.
- Testar acesso entre organizações.
- Testar acesso entre projetos.

RLS não substitui a autorização granular dos documentos de origem.

---

## 37. Prisma Architecture

### Proposed Structure

```text
packages/database/
  prisma/
    schema.prisma
    models/
      identity.prisma
      organization.prisma
      project.prisma
      authorization.prisma
      integration.prisma
      repository.prisma
      knowledge.prisma
      agent.prisma
      conversation.prisma
      execution.prisma
      mcp.prisma
      planning.prisma
      onboarding.prisma
      impact.prisma
      devops.prisma
      governance.prisma
      usage.prisma
      audit.prisma
      evaluation.prisma
    migrations/
    seed/
  src/
    client.ts
    repositories/
    transactions/
    vector/
    security/
    index.ts
  package.json
  prisma.config.ts
```

Utilizar schema multifile quando suportado pela versão selecionada do Prisma.

Caso contrário, adaptar a estrutura sem alterar os domínios conceituais.

---

## 38. Initial Prisma Schema

A Fase 01 deverá iniciar somente com as entidades fundamentais.

O exemplo abaixo representa uma referência inicial simplificada.

```prisma
enum UserStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
  DELETED
}

enum ProjectStatus {
  ACTIVE
  INACTIVE
  ARCHIVED
}

enum MembershipStatus {
  ACTIVE
  PENDING
  REVOKED
}

model User {
  id          String     @id @default(uuid()) @db.Uuid
  name        String     @db.VarChar(255)
  email       String     @db.VarChar(320)
  avatarUrl   String?    @map("avatar_url")
  status      UserStatus @default(ACTIVE)

  lastLoginAt DateTime? @map("last_login_at") @db.Timestamptz(6)
  createdAt   DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt   DateTime  @updatedAt @map("updated_at") @db.Timestamptz(6)
  deletedAt   DateTime? @map("deleted_at") @db.Timestamptz(6)

  identities          UserIdentity[]
  organizationMembers OrganizationMember[]
  projectMembers      ProjectMember[]

  @@index([email])
  @@map("users")
}

model UserIdentity {
  id        String @id @default(uuid()) @db.Uuid
  userId    String @map("user_id") @db.Uuid
  provider  String
  issuer    String
  subject   String

  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  user User @relation(
    fields: [userId],
    references: [id]
  )

  @@unique([issuer, subject])
  @@index([userId])
  @@map("user_identities")
}

model Organization {
  id          String  @id @default(uuid()) @db.Uuid
  name        String  @db.VarChar(255)
  slug        String  @unique @db.VarChar(120)
  description String?
  settings    Json?

  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime  @updatedAt @map("updated_at") @db.Timestamptz(6)
  deletedAt DateTime? @map("deleted_at") @db.Timestamptz(6)

  members  OrganizationMember[]
  projects Project[]

  @@map("organizations")
}

model OrganizationMember {
  id             String @id @default(uuid()) @db.Uuid
  organizationId String @map("organization_id") @db.Uuid
  userId         String @map("user_id") @db.Uuid
  status         MembershipStatus @default(ACTIVE)

  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  organization Organization @relation(
    fields: [organizationId],
    references: [id]
  )

  user User @relation(
    fields: [userId],
    references: [id]
  )

  projectMemberships ProjectMember[]

  @@unique([organizationId, userId])
  @@index([userId])
  @@map("organization_members")
}

model Project {
  id             String @id @default(uuid()) @db.Uuid
  organizationId String @map("organization_id") @db.Uuid

  name        String @db.VarChar(255)
  slug        String @db.VarChar(120)
  description String?
  status      ProjectStatus @default(ACTIVE)
  settings    Json?

  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime  @updatedAt @map("updated_at") @db.Timestamptz(6)
  deletedAt DateTime? @map("deleted_at") @db.Timestamptz(6)

  organization Organization @relation(
    fields: [organizationId],
    references: [id]
  )

  members ProjectMember[]

  @@unique([organizationId, slug])
  @@unique([organizationId, id])
  @@index([organizationId, status])
  @@map("projects")
}

model ProjectMember {
  id             String @id @default(uuid()) @db.Uuid
  organizationId String @map("organization_id") @db.Uuid
  projectId      String @map("project_id") @db.Uuid
  userId         String @map("user_id") @db.Uuid
  status         MembershipStatus @default(ACTIVE)

  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  project Project @relation(
    fields: [organizationId, projectId],
    references: [organizationId, id]
  )

  organizationMember OrganizationMember @relation(
    fields: [organizationId, userId],
    references: [organizationId, userId]
  )

  user User @relation(
    fields: [userId],
    references: [id]
  )

  @@unique([projectId, userId])
  @@index([organizationId, userId])
  @@map("project_members")
}
```

O Claude Code deverá completar e validar o schema inicial, incluindo Role, Permission e tabelas de atribuição de roles.

O exemplo não substitui os requisitos completos deste documento.

---

## 39. Prisma and pgvector

Quando a versão do Prisma selecionada não oferecer suporte nativo completo ao tipo vector, utilizar:

- Unsupported database types.
- Custom SQL migrations.
- Parameterized raw queries.
- Dedicated vector repository.
- Typed SQL quando compatível.

Exemplo conceitual:

```prisma
model DocumentEmbedding {
  id               String @id @default(uuid()) @db.Uuid
  organizationId   String @map("organization_id") @db.Uuid
  projectId        String @map("project_id") @db.Uuid
  chunkId          String @map("chunk_id") @db.Uuid
  embeddingModelId String @map("embedding_model_id") @db.Uuid

  embedding Unsupported("vector(1536)")

  contentHash String @map("content_hash")

  createdAt DateTime
    @default(now())
    @map("created_at")
    @db.Timestamptz(6)

  @@unique([chunkId, embeddingModelId])
  @@index([organizationId, projectId, embeddingModelId])
  @@map("document_embeddings")
}
```

A dimensão deverá ser substituída pela configuração efetivamente adotada.

Não utilizar concatenação de strings para construir consultas SQL com entradas externas.

---

## 40. Migration Strategy

### Development

```bash
pnpm exec prisma validate
pnpm exec prisma generate
pnpm exec prisma migrate dev
```

### Production

```bash
pnpm exec prisma migrate deploy
```

Executar os comandos no contexto correto do pacote de banco de dados.

### Migration Rules

- Versionar migrations.
- Não alterar migrations já aplicadas em ambientes compartilhados.
- Revisar SQL gerado.
- Validar constraints.
- Validar índices.
- Avaliar locks.
- Preservar dados existentes.
- Documentar alterações incompatíveis.
- Utilizar estratégia expand-contract quando necessário.
- Validar backup e recuperação.

Não executar `prisma migrate reset` em ambientes compartilhados ou corporativos.

---

## 41. Seed Strategy

Criar dados sintéticos para desenvolvimento.

### Initial Seed

- One demonstration organization.
- One demonstration project.
- Synthetic users.
- Default roles.
- Default permissions.
- Five agent definitions.
- Integration catalog.
- Demonstration configurations.

### Example Organization

```text
Engineering Demo
```

### Example Project

```text
Sites Diag — Demo
```

### Default Agents

| Code | Name | Color |
|---|---|---|
| project-knowledge | Project Knowledge | #8B5CF6 |
| onboarding | Onboarding | #22C55E |
| planning | Planning | #3B82F6 |
| impact-analyzer | Impact Analyzer | #F97316 |
| devops | DevOps | #A855F7 |

Os seeds deverão ser idempotentes.

Não incluir código proprietário, dados reais de pacientes, credenciais ou logs corporativos.

---

## 42. Soft Delete and Hard Delete

### Soft Delete

Aplicável quando necessário para:

- Organizations.
- Projects.
- Users.
- Conversations.
- Integrations.
- Documents.

### Hard Delete

Aplicável conforme política de retenção para:

- Expired artifacts.
- Revoked embeddings.
- Expired caches.
- Temporary files.
- Documents permanently removed.

### Mandatory Rules

Soft delete não representa exclusão definitiva de dados.

Recursos revogados deverão ficar imediatamente indisponíveis para consultas.

Implementar processos assíncronos de remoção física conforme política autorizada.

---

## 43. Data Retention

| Entity | Initial Proposal |
|---|---|
| Conversations | 90 days |
| Messages | 90 days |
| Conversation summaries | Same as conversation |
| Agent executions | 180 days |
| Tool executions | 180 days |
| Operational evidence | Configurable |
| Temporary artifacts | 24 hours |
| Audit events | 365 days |
| Knowledge documents | While authorized |
| Document embeddings | While source remains authorized |
| Usage records | According to corporate policy |

Os períodos deverão respeitar `docs/SECURITY.md` e as políticas corporativas.

A exclusão deverá considerar referências, índices, caches, objetos armazenados e backups.

---

## 44. Transaction and Consistency Strategy

Utilizar transações para operações que exigem consistência entre entidades.

### Transactional Operations

- Organization creation.
- Project creation.
- Membership assignment.
- Role assignment.
- Document version activation.
- Approval consumption.
- Budget reservation.
- Agent execution state transitions.
- Usage registration.

### External Operations

Não manter transações de banco abertas durante:

- LLM requests.
- External API requests.
- Embedding generation.
- MCP tool execution.
- Object storage uploads.

Utilizar estados intermediários, idempotência e reconciliação.

Avaliar Transactional Outbox para operações que exigem consistência entre PostgreSQL e BullMQ.

---

## 45. Idempotency Strategy

### Idempotent Operations

- Webhook processing.
- Repository synchronization.
- Document ingestion.
- Embedding generation.
- Agent execution requests.
- Approval consumption.
- Usage registration.

### Proposed IdempotencyRecord

| Field | Type |
|---|---|
| id | UUID |
| organizationId | UUID |
| projectId | UUID, nullable |
| operation | VARCHAR |
| idempotencyKey | VARCHAR |
| requestHash | VARCHAR |
| resultReference | VARCHAR |
| status | JobStatus |
| expiresAt | TIMESTAMPTZ |
| createdAt | TIMESTAMPTZ |

A mesma chave não deverá aceitar payloads incompatíveis.

---

## 46. Data Access Architecture

```mermaid
flowchart TD
    A["NestJS Controller"]
    B["Application Service"]
    C["Authorization Policy"]
    D["Domain Repository"]
    E["Prisma Client"]
    F["PostgreSQL"]
    G["Vector Repository"]
    H["Parameterized SQL"]
    I["pgvector"]

    A --> B --> C --> D
    D --> E --> F
    D --> G --> H --> I
```

### Mandatory Rules

- Controllers não deverão acessar Prisma diretamente.
- Centralizar operações de persistência em repositories ou serviços de dados.
- Aplicar autorização antes de acessar recursos.
- Utilizar transações explicitamente quando necessário.
- Evitar consultas N+1.
- Implementar paginação.
- Limitar resultados.
- Utilizar projeções para campos necessários.
- Não retornar entidades de banco diretamente quando contiverem informações internas.

---

## 47. Pagination Strategy

Utilizar cursor-based pagination para grandes coleções.

### Applicable Entities

- Conversations.
- Messages.
- Documents.
- Agent executions.
- Audit events.
- Usage records.
- Integration synchronization runs.

### Example Contract

```typescript
export interface CursorPagination {
  cursor?: string;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
  hasNextPage: boolean;
}
```

Utilizar ordenação determinística com timestamp e identificador.

Aplicar limites máximos no backend.

---

## 48. Performance and Scalability

### Initial Strategy

- Single PostgreSQL instance.
- Connection pooling.
- Proper indexing.
- Redis caching.
- Background processing.
- Batch ingestion.
- Incremental indexing.
- Limited query sizes.

### Future Optimizations

Avaliar somente quando necessário:

- PostgreSQL read replicas.
- Table partitioning.
- Dedicated vector database.
- Dedicated graph database.
- Distributed workers.
- Object storage lifecycle optimization.
- Materialized views.
- Dedicated analytics storage.

Não introduzir complexidade prematuramente.

---

## 49. Database Testing Strategy

### Required Tests

- Entity creation.
- Unique constraints.
- Foreign key constraints.
- Organization isolation.
- Project isolation.
- Role assignments.
- Unauthorized document retrieval.
- Cross-project vector retrieval.
- Permission revocation.
- Transaction rollback.
- Concurrent budget reservations.
- Approval replay prevention.
- Idempotent indexing.
- Document deletion.
- Embedding deletion.
- Migration execution.
- Seed idempotency.

Utilizar PostgreSQL real em testes de integração quando necessário.

Avaliar Testcontainers para provisionamento de dependências isoladas.

SQLite não deverá substituir testes de funcionalidades específicas do PostgreSQL e pgvector.

---

## 50. Data Model Implementation Roadmap

### Phase 01 — Foundation and UI

Implementar:

- User.
- UserIdentity.
- Organization.
- OrganizationMember.
- Project.
- ProjectMember.
- ProjectEnvironment, se necessário.
- Role.
- Permission.
- RolePermission.
- OrganizationMemberRole.
- ProjectMemberRole.

Entidades mínimas de catálogo e demonstração poderão ser adicionadas quando necessárias à interface.

### Phase 02 — Integration Engine

Implementar:

- Integration.
- IntegrationCredential.
- ProjectIntegration.
- IntegrationResource.
- IntegrationSyncRun.
- Repository.
- RepositoryBranch.
- RepositoryFile.
- AuditEvent.

### Phase 03 — Knowledge Engine

Implementar:

- KnowledgeSource.
- Document.
- DocumentVersion.
- DocumentChunk.
- EmbeddingModel.
- DocumentEmbedding.
- DocumentAccessGrant.
- IndexingRun.

### Phase 04 — Project Knowledge Agent

Implementar:

- Agent.
- ProjectAgent.
- AgentPromptVersion.
- Conversation.
- Message.
- MessageCitation.
- MessageFeedback.
- ConversationSummary.
- AgentExecution.
- ExecutionStep.
- LLMProvider.
- LLMModel.
- ModelPricing.
- UsageRecord.
- UsageBudget.
- BudgetReservation.
- ToolDefinition.
- ToolExecution.
- AgentToolPermission.
- ProjectToolPolicy.

### Phase 05 — Onboarding Agent

Implementar:

- OnboardingGuide.
- OnboardingStep.
- UserOnboardingProgress.

### Phase 06 — Planning Agent

Implementar:

- TechnicalPlan.
- TechnicalPlanTask.
- TechnicalPlanTaskDependency.
- ApprovalRequest.
- ApprovalDecision.
- ExecutionArtifact.

### Phase 07 — Impact Analyzer

Implementar:

- DependencySnapshot.
- DependencyNode.
- DependencyEdge.
- ImpactAnalysis.
- ImpactFinding.

### Phase 08 — DevOps Agent

Implementar:

- DevOpsInvestigation.
- OperationalEvidence.
- InvestigationHypothesis.
- HypothesisEvidence.

### Phase 09 — Multi-Agent Orchestration

Evoluir:

- WorkflowCheckpoint.
- MCPServer.
- Parent agent executions.
- Tool governance.
- Workflow state.
- Multi-agent execution tracking.

A infraestrutura MCP necessária aos agentes anteriores deverá ser implementada na primeira fase em que houver dependência real.

### Phase 10 — Production Readiness

Consolidar:

- SecurityPolicy.
- EmergencyControl.
- EvaluationDataset.
- EvaluationCase.
- EvaluationRun.
- EvaluationResult.
- Retention jobs.
- Backup and recovery.
- Index optimization.
- Database security.
- Performance validation.

Controles fundamentais de segurança, auditoria, idempotência e avaliação deverão ser introduzidos assim que suas funcionalidades dependentes forem implementadas.

---

## 51. Database Definition of Done

Uma entidade somente poderá ser considerada concluída quando:

- [ ] Prisma model implemented.
- [ ] Database migration created.
- [ ] Migration validated.
- [ ] Primary key defined.
- [ ] Foreign keys defined.
- [ ] Unique constraints defined.
- [ ] Required indexes created.
- [ ] Organization isolation validated.
- [ ] Project isolation validated.
- [ ] Authorization implemented.
- [ ] Input validation implemented.
- [ ] Relevant tests implemented.
- [ ] Relevant tests executed.
- [ ] Documentation updated.
- [ ] Implementation status updated.

---

## 52. Claude Code Implementation Instructions

Durante a implementação do modelo de dados, o Claude Code deverá:

1. Consultar o `PROJECT_SPEC.md`.
2. Consultar o `docs/ARCHITECTURE.md`.
3. Consultar o `docs/SECURITY.md`.
4. Consultar o `docs/ROADMAP.md`.
5. Consultar o `docs/IMPLEMENTATION_STATUS.md`.
6. Identificar as entidades necessárias à fase atual.
7. Inspecionar o schema existente.
8. Preservar migrations existentes.
9. Validar relacionamentos.
10. Implementar constraints.
11. Implementar índices.
12. Implementar repositories.
13. Criar testes de integração.
14. Executar Prisma Validate.
15. Executar Prisma Generate.
16. Validar migrations em ambiente local autorizado.
17. Executar testes.
18. Atualizar a documentação.
19. Atualizar o estado da implementação.

### Prohibited Actions

- Implementar todo o modelo de dados antecipadamente.
- Executar migrations destrutivas sem autorização.
- Excluir dados existentes sem aprovação.
- Armazenar credenciais diretamente no banco.
- Desabilitar constraints para contornar erros.
- Ignorar isolamento entre projetos.
- Utilizar dados reais de pacientes.
- Criar entidades sem finalidade definida.
- Declarar migrations validadas sem executá-las.

---

## 53. Related Documents

- `PROJECT_SPEC.md`
- `CLAUDE.md`
- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/SECURITY.md`
- `docs/ROADMAP.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/INTEGRATIONS.md`
- `docs/AI_AGENTS.md`
- `docs/RAG_PIPELINE.md`
- `docs/MCP_ARCHITECTURE.md`
- `docs/TESTING.md`
- `docs/DEPLOYMENT.md`

---

## 54. Final Data Architecture Statement

O Engineering AI Hub deverá possuir uma arquitetura de dados modular, segura, extensível e orientada aos domínios da aplicação.

O PostgreSQL será a fonte primária de verdade.

O pgvector será utilizado para recuperação semântica.

Redis será utilizado para cache e processamento temporário.

BullMQ será utilizado para execução assíncrona.

S3 ou MinIO será utilizado para documentos e artefatos autorizados.

OpenObserve será utilizado para observabilidade e inteligência operacional.

A persistência deverá preservar a integridade, as permissões, a rastreabilidade e o isolamento de todos os recursos.

Implement incrementally.

Preserve data integrity.

Enforce authorization at every layer.

Never compromise security for convenience.