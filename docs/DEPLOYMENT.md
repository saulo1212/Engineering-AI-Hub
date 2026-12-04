# Engineering AI Hub — Infrastructure and Deployment

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | Infrastructure and Deployment |
| Version | 1.0.0 |
| Status | Proposed |
| Architecture | Modular Monolith + Background Worker |
| Containerization | Docker |
| Local Infrastructure | Docker Compose |
| Production Orchestration | Kubernetes |
| Deployment Management | Helm |
| CI/CD | Azure DevOps / GitHub Actions |
| Database | PostgreSQL + pgvector |
| Cache and Queue | Redis + BullMQ |
| Object Storage | S3-compatible Storage |
| Observability | OpenTelemetry + OpenObserve |
| AI Observability | Langfuse |
| Identity Provider | Corporate OIDC |
| Development Agent | Claude Code |

---

## 2. Purpose

Este documento estabelece a arquitetura de infraestrutura, provisionamento, configuração, distribuição, implantação, operação, monitoramento, escalabilidade e recuperação do Engineering AI Hub.

A infraestrutura deverá permitir evolução progressiva desde o ambiente local de desenvolvimento até ambientes corporativos de produção.

### Main Objectives

- Simplify local development.
- Ensure reproducible environments.
- Automate application deployment.
- Ensure infrastructure security.
- Enable horizontal scalability.
- Support corporate integrations.
- Ensure operational observability.
- Control infrastructure costs.
- Control AI execution costs.
- Support disaster recovery.
- Prevent unauthorized production changes.
- Maintain deployment traceability.

---

## 3. Infrastructure Principles

- Infrastructure as Code.
- Configuration as Code.
- Immutable container images.
- Environment isolation.
- Least privilege.
- Secure by default.
- Cloud portability.
- Horizontal scalability.
- Automated validation.
- Observable infrastructure.
- Controlled infrastructure changes.
- Human approval for production deployments.
- Progressive infrastructure evolution.

Não introduzir complexidade operacional sem necessidade comprovada.

A infraestrutura inicial deverá ser compatível com a arquitetura de monólito modular.

Não criar microsserviços independentes prematuramente.

---

## 4. Infrastructure Technology Stack

| Technology | Responsibility |
|---|---|
| Docker | Application containerization |
| Docker Compose | Local infrastructure |
| Kubernetes | Production orchestration |
| Helm | Kubernetes deployment templates |
| Terraform | Optional infrastructure provisioning |
| PostgreSQL | Relational persistence |
| pgvector | Vector persistence |
| Redis | Cache and queue infrastructure |
| BullMQ | Background processing |
| MinIO | Local S3-compatible storage |
| S3-compatible Storage | Corporate object storage |
| OpenTelemetry | Telemetry instrumentation |
| OpenObserve | Logs, metrics and traces |
| Langfuse | AI execution observability |
| Pino | Structured application logging |
| Azure DevOps | Proposed corporate CI/CD |
| GitHub Actions | Alternative CI/CD |
| Trivy | Container security scanning |
| Gitleaks | Secret detection |
| External Secrets Operator | Optional secret synchronization |
| cert-manager | Optional certificate automation |
| Corporate Ingress Controller | HTTP traffic routing |

Utilizar preferencialmente serviços corporativos existentes e aprovados.

Não provisionar ferramentas duplicadas quando a organização já disponibilizar capacidades equivalentes.

---

## 5. Deployment Architecture

```mermaid
flowchart TD
    USER["Corporate Users"]
    IDP["Corporate Identity Provider"]
    INGRESS["Ingress / TLS"]

    USER --> INGRESS
    USER --> IDP

    subgraph K8S["Kubernetes Cluster"]
        WEB["Next.js Web"]
        API["NestJS API"]
        WORKER["BullMQ Worker"]

        AI["AI Core"]
        RAG["Knowledge Engine"]
        MCP["MCP Gateway"]
        AGENTS["AI Agents"]

        WEB --> API
        API --> AI
        API --> RAG
        API --> MCP
        AI --> AGENTS
        API --> WORKER
    end

    INGRESS --> WEB
    INGRESS --> API

    API --> PG["PostgreSQL + pgvector"]
    API --> REDIS["Redis"]
    WORKER --> REDIS
    WORKER --> PG

    WORKER --> STORAGE["Object Storage"]

    AI --> LLM["Approved LLM Providers"]
    MCP --> TOOLS["Approved Corporate Integrations"]

    API --> OTEL["OpenTelemetry Collector"]
    WORKER --> OTEL
    WEB --> OTEL

    OTEL --> OBS["OpenObserve"]
    AI --> LANGFUSE["Langfuse"]
```

AI Core, Knowledge Engine, MCP Gateway e AI Agents representam módulos lógicos da aplicação.

Não deverão ser implantados como serviços independentes na arquitetura inicial.

---

## 6. Deployment Units

### Web Application

Responsável pela interface do Engineering AI Hub.

- Next.js App Router.
- Authentication interface.
- Dashboard.
- Agent conversations.
- Integration management.
- Knowledge management.
- Administration.
- Execution history.
- Streaming visualization.

Deployment unit:

```text
engineering-ai-hub-web
```

### API Application

Responsável pela lógica principal da plataforma.

- NestJS.
- REST API.
- Authentication and authorization.
- Project management.
- Integration management.
- Agent execution.
- LangGraph orchestration.
- RAG retrieval.
- MCP Gateway.
- SSE streaming.
- Audit management.
- Usage management.

Deployment unit:

```text
engineering-ai-hub-api
```

### Worker Application

Responsável pelo processamento assíncrono.

- Repository synchronization.
- Document ingestion.
- Embedding generation.
- Incremental indexing.
- Permission synchronization.
- Dependency analysis.
- Background evaluations.
- Scheduled maintenance jobs.

Deployment unit:

```text
engineering-ai-hub-worker
```

Cada unidade deverá possuir imagem, configuração, recursos e estratégia de escalabilidade próprios.

---

## 7. Infrastructure Repository Structure

```text
engineering-ai-hub/
  apps/
    web/
      Dockerfile
      .dockerignore

    api/
      Dockerfile
      .dockerignore

    worker/
      Dockerfile
      .dockerignore

  packages/

  infrastructure/
    docker/
      compose.yaml
      compose.dev.yaml
      compose.test.yaml

    helm/
      engineering-ai-hub/
        Chart.yaml
        values.yaml
        values.schema.json

        templates/
          _helpers.tpl
          web-deployment.yaml
          web-service.yaml
          api-deployment.yaml
          api-service.yaml
          worker-deployment.yaml
          ingress.yaml
          configmap.yaml
          serviceaccount.yaml
          networkpolicy.yaml
          hpa-web.yaml
          hpa-api.yaml
          hpa-worker.yaml
          pdb.yaml
          migration-job.yaml
          externalsecret.yaml

    environments/
      development/
        values.yaml

      staging/
        values.yaml

      production/
        values.yaml

    terraform/
      modules/
      environments/

    observability/
      otel-collector.yaml
      dashboards/
      alerts/

    scripts/
      bootstrap-local.sh
      validate-environment.sh
      migrate-database.sh
      backup-database.sh
      restore-database.sh

  pipelines/
    templates/
    azure-pipelines.yml

  docs/
    DEPLOYMENT.md

  .env.example
  .dockerignore
  package.json
  pnpm-workspace.yaml
  turbo.json
```

A estrutura deverá ser implementada progressivamente.

Não criar arquivos vazios ou infraestrutura fictícia apenas para representar a estrutura proposta.

---

## 8. Environment Strategy

| Environment | Purpose | Data |
|---|---|---|
| Local | Developer environment | Synthetic |
| Test | Automated testing | Synthetic |
| Sandbox | Integration experimentation | Approved test data |
| Development | Shared development | Authorized data |
| Staging | Release validation | Sanitized or approved data |
| Production | Corporate operation | Authorized corporate data |

### Environment Isolation

Cada ambiente deverá possuir isolamento adequado de:

- Database.
- Redis.
- Queue namespaces.
- Object storage.
- Credentials.
- Identity provider configuration.
- Integration permissions.
- MCP connections.
- AI execution budgets.
- Observability configuration.
- Encryption keys.

Não compartilhar credenciais de produção com ambientes de desenvolvimento.

Não utilizar dados clínicos ou informações de pacientes.

---

## 9. Local Development Architecture

O ambiente local deverá ser simples de inicializar.

```mermaid
flowchart TD
    DEV["Developer"]

    DEV --> WEB["Next.js :3000"]
    DEV --> API["NestJS :3001"]

    API --> PG["PostgreSQL + pgvector"]
    API --> REDIS["Redis"]
    API --> WORKER["BullMQ Worker"]

    WORKER --> PG
    WORKER --> REDIS
    WORKER --> MINIO["MinIO"]

    API --> MOCK["Mock Integrations"]
    API --> LLM["Mock or Approved LLM"]
```

### Recommended Local Mode

Executar aplicações Node.js diretamente na máquina do desenvolvedor para facilitar hot reload.

Executar dependências de infraestrutura através do Docker Compose.

### Optional Full Container Mode

Permitir execução de todas as aplicações através de containers para demonstrações e validações de distribuição.

---

## 10. Local Development Requirements

- Git.
- Node.js LTS supported by the project.
- pnpm.
- Docker Engine or Docker Desktop.
- Docker Compose.
- Sufficient local memory and disk space.

### Optional Tools

- kubectl.
- Helm.
- Terraform.
- k9s.
- kind or minikube.

As versões deverão ser fixadas após validação de compatibilidade.

Utilizar `packageManager` no `package.json` e um mecanismo de versionamento do Node.js, como `.nvmrc`.

---

## 11. Docker Compose Infrastructure

### Core Services

| Service | Responsibility |
|---|---|
| PostgreSQL | Application database |
| pgvector | Vector search extension |
| Redis | Cache and queues |
| MinIO | Local object storage |

### Optional Services

- OpenTelemetry Collector.
- OpenObserve.
- Langfuse.
- Mock MCP Server.
- Mock corporate integration server.
- Local OIDC provider.

Serviços opcionais deverão utilizar Docker Compose profiles ou configurações equivalentes.

O ambiente básico não deverá exigir toda a infraestrutura de observabilidade e avaliação de IA.

---

## 12. Proposed Docker Compose Configuration

```yaml
name: engineering-ai-hub

services:
  postgres:
    image: ${POSTGRES_IMAGE}
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test:
        - CMD-SHELL
        - pg_isready -U "$${POSTGRES_USER}" -d "$${POSTGRES_DB}"
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: ${REDIS_IMAGE}
    command:
      - redis-server
      - --appendonly
      - "yes"
      - --maxmemory-policy
      - noeviction
    ports:
      - "127.0.0.1:6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test:
        - CMD
        - redis-cli
        - ping
      interval: 10s
      timeout: 5s
      retries: 5

  minio:
    image: ${MINIO_IMAGE}
    command:
      - server
      - /data
      - --console-address
      - ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_ROOT_USER}
      MINIO_ROOT_PASSWORD: ${MINIO_ROOT_PASSWORD}
    ports:
      - "127.0.0.1:9000:9000"
      - "127.0.0.1:9001:9001"
    volumes:
      - minio_data:/data

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

Este exemplo representa exclusivamente uma configuração local inicial.

As imagens deverão possuir versões fixadas e validadas. A imagem PostgreSQL deverá incluir suporte compatível ao pgvector.

Credenciais locais deverão ser exclusivas do ambiente de desenvolvimento.

Não reutilizar esta configuração diretamente em produção.

---

## 13. Local Development Workflow

### Initial Setup

```bash
pnpm install --frozen-lockfile
```

```bash
docker compose \
  --env-file .env \
  -f infrastructure/docker/compose.yaml \
  up -d
```

```bash
pnpm db:migrate:dev
pnpm db:seed
pnpm dev
```

### Infrastructure Status

```bash
docker compose \
  -f infrastructure/docker/compose.yaml \
  ps
```

### Stop Infrastructure

```bash
docker compose \
  -f infrastructure/docker/compose.yaml \
  stop
```

Os comandos representam a interface operacional proposta.

Deverão ser ajustados aos scripts efetivamente implementados no monorepo.

Não executar comandos de remoção de volumes sem autorização explícita.

---

## 14. Local Service Ports

| Service | Proposed Port |
|---|---:|
| Next.js Web | 3000 |
| NestJS API | 3001 |
| PostgreSQL | 5432 |
| Redis | 6379 |
| MinIO API | 9000 |
| MinIO Console | 9001 |
| OpenObserve | 5080 |
| Langfuse | 3002 |
| Mock MCP Server | 3003 |
| OpenTelemetry OTLP gRPC | 4317 |
| OpenTelemetry OTLP HTTP | 4318 |

Portas deverão ser configuráveis para evitar conflitos locais.

Serviços administrativos deverão permanecer vinculados à interface local sempre que possível.

---

## 15. Environment Configuration

Utilizar variáveis de ambiente validadas durante a inicialização.

### Configuration Categories

- Application.
- Database.
- Redis.
- Object storage.
- Authentication.
- AI providers.
- Embedding providers.
- RAG.
- MCP.
- Corporate integrations.
- Observability.
- Security.
- Execution limits.
- Feature flags.

### Validation Requirements

- Required variable validation.
- Type validation.
- URL validation.
- Environment-specific validation.
- Secret reference validation.
- Invalid configuration rejection.

A aplicação deverá falhar de maneira controlada quando configurações obrigatórias estiverem ausentes.

---

## 16. Environment Variable Reference

### Application

```dotenv
NODE_ENV=development
APP_ENV=local
APP_NAME=engineering-ai-hub

WEB_PORT=3000
API_PORT=3001

WEB_BASE_URL=http://localhost:3000
API_BASE_URL=http://localhost:3001

LOG_LEVEL=debug
```

### Database

```dotenv
POSTGRES_IMAGE=
POSTGRES_DB=engineering_ai_hub
POSTGRES_USER=engineering_ai_hub
POSTGRES_PASSWORD=

DATABASE_URL=
DIRECT_DATABASE_URL=
```

### Redis

```dotenv
REDIS_IMAGE=
REDIS_URL=redis://localhost:6379
REDIS_KEY_PREFIX=engineering-ai-hub:local:
BULLMQ_PREFIX=engineering-ai-hub-local
```

### Object Storage

```dotenv
MINIO_IMAGE=
MINIO_ROOT_USER=
MINIO_ROOT_PASSWORD=

OBJECT_STORAGE_ENDPOINT=http://localhost:9000
OBJECT_STORAGE_REGION=local
OBJECT_STORAGE_BUCKET=engineering-ai-hub-local
OBJECT_STORAGE_ACCESS_KEY=
OBJECT_STORAGE_SECRET_KEY=
OBJECT_STORAGE_FORCE_PATH_STYLE=true
```

### Authentication

```dotenv
AUTH_PROVIDER=mock

OIDC_ISSUER_URL=
OIDC_CLIENT_ID=
OIDC_CLIENT_SECRET=
OIDC_REDIRECT_URI=

SESSION_SECRET=
```

### Artificial Intelligence

```dotenv
AI_PROVIDER=mock
AI_DEFAULT_MODEL=
AI_ADVANCED_MODEL=

OPENAI_API_KEY=
AZURE_OPENAI_ENDPOINT=
AZURE_OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GOOGLE_AI_API_KEY=

EMBEDDING_PROVIDER=mock
EMBEDDING_MODEL=
EMBEDDING_DIMENSION=
```

### RAG

```dotenv
RAG_TOP_K=10
RAG_MAX_CANDIDATES=50
RAG_RERANKING_ENABLED=false
RAG_MAX_CONTEXT_TOKENS=12000
```

### MCP

```dotenv
MCP_ENABLED=false
MCP_MAX_TOOL_CALLS=10
MCP_TOOL_TIMEOUT_MS=30000
MCP_MAX_RESPONSE_BYTES=1048576
```

### Execution Governance

```dotenv
AI_MAX_EXECUTION_STEPS=15
AI_MAX_EXECUTION_DURATION_MS=120000
AI_MAX_CONCURRENT_EXECUTIONS_PER_USER=3
AI_MAX_RETRIES=2
```

### Observability

```dotenv
OTEL_ENABLED=false
OTEL_SERVICE_NAME=engineering-ai-hub
OTEL_EXPORTER_OTLP_ENDPOINT=

OPENOBSERVE_URL=
OPENOBSERVE_ORGANIZATION=
OPENOBSERVE_AUTH_TOKEN=

LANGFUSE_ENABLED=false
LANGFUSE_BASE_URL=
LANGFUSE_PUBLIC_KEY=
LANGFUSE_SECRET_KEY=
```

### Feature Flags

```dotenv
FEATURE_KNOWLEDGE_AGENT=false
FEATURE_ONBOARDING_AGENT=false
FEATURE_PLANNING_AGENT=false
FEATURE_IMPACT_ANALYZER=false
FEATURE_DEVOPS_AGENT=false
FEATURE_MULTI_AGENT=false

FEATURE_EXTERNAL_WRITES=false
FEATURE_LIVE_INTEGRATIONS=false
```

Os nomes representam contratos iniciais propostos.

Configurações de integração específicas por organização e projeto deverão ser armazenadas através dos mecanismos de configuração e gerenciamento de segredos da aplicação.

Não utilizar variáveis globais para substituir isolamento entre projetos.

O provider mock deverá ser explicitamente proibido em produção.

---

## 17. Secret Management

### Local Development

Utilizar arquivos `.env` não versionados.

Versionar exclusivamente `.env.example`, sem credenciais reais.

### Corporate Environments

Utilizar mecanismos aprovados pela organização.

Possible providers:

- Azure Key Vault.
- AWS Secrets Manager.
- Google Secret Manager.
- HashiCorp Vault.
- Corporate secret management service.

### Kubernetes Integration

Utilizar, quando aprovado:

- External Secrets Operator.
- Secrets Store CSI Driver.
- Workload Identity.
- Managed Identity.

### Mandatory Rules

- Never commit credentials.
- Never bake secrets into container images.
- Never store credentials in Helm values files.
- Never expose secrets through frontend variables.
- Never log secret values.
- Never reuse production secrets in local environments.
- Rotate credentials according to corporate policies.
- Revoke compromised credentials immediately.

Kubernetes Secrets não deverão ser considerados um mecanismo completo de proteção sem controles adicionais de acesso e criptografia.

---

## 18. Container Image Strategy

Criar imagens independentes para:

```text
engineering-ai-hub-web
engineering-ai-hub-api
engineering-ai-hub-worker
```

### Image Requirements

- Multi-stage builds.
- Supported Node.js LTS base image.
- Pinned base image versions.
- Minimal runtime dependencies.
- Non-root runtime user.
- No development dependencies in production runtime.
- No embedded secrets.
- No unnecessary build tools.
- Reproducible dependency installation.
- Container vulnerability scanning.
- Graceful shutdown support.
- OCI-compatible image metadata.

Utilizar o lockfile do pnpm como fonte de dependências.

---

## 19. Monorepo Container Build Strategy

O monorepo deverá utilizar Turborepo para organizar builds e dependências.

### Proposed Build Flow

```mermaid
flowchart LR
    A["Monorepo"]
    B["Dependency Pruning"]
    C["Install Dependencies"]
    D["Build Application"]
    E["Runtime Image"]
    F["Security Scan"]
    G["Container Registry"]

    A --> B --> C --> D --> E --> F --> G
```

Avaliar `turbo prune` com suporte ao fluxo Docker.

Cada imagem deverá incluir apenas os packages necessários à aplicação correspondente.

Não copiar todo o monorepo para a imagem final sem necessidade.

---

## 20. Next.js Deployment

### Production Configuration

Utilizar o modo standalone do Next.js quando compatível com a configuração do projeto.

```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
};

export default nextConfig;
```

### Requirements

- Include required static assets.
- Include public directory.
- Configure monorepo output tracing when necessary.
- Validate runtime configuration.
- Support graceful termination.
- Avoid exposing backend credentials.
- Validate Content Security Policy.
- Support responsive production builds.

Variáveis `NEXT_PUBLIC_*` deverão conter exclusivamente informações públicas.

Configurações incorporadas durante o build deverão ser diferenciadas das configurações disponíveis em runtime.

---

## 21. NestJS Deployment

A API deverá executar em modo de produção utilizando artefatos compilados.

### Requirements

- Production build.
- Global input validation.
- Structured logging.
- Graceful shutdown hooks.
- Health endpoints.
- OpenTelemetry instrumentation.
- Controlled request timeouts.
- API versioning.
- SSE support.
- Authentication and authorization.
- Runtime configuration validation.

### Proposed Runtime Command

```bash
node dist/main.js
```

O caminho final deverá corresponder ao build real do monorepo.

---

## 22. Worker Deployment

O Worker deverá ser implantado separadamente da API.

### Responsibilities

- Consume BullMQ jobs.
- Execute repository synchronization.
- Process document ingestion.
- Generate embeddings.
- Update knowledge indexes.
- Process dependency analysis.
- Execute approved background evaluations.

### Requirements

- Graceful queue shutdown.
- Configurable concurrency.
- Job idempotency.
- Bounded retry.
- Job timeout.
- Failure reporting.
- Permission revalidation.
- Execution budget enforcement.
- Recovery after worker interruption.

Durante encerramento, o Worker deverá interromper a aquisição de novos jobs e tratar os jobs em execução conforme a política de recuperação.

---

## 23. Container Registry

Utilizar um registry corporativo aprovado.

### Possible Registries

- Azure Container Registry.
- Amazon Elastic Container Registry.
- Google Artifact Registry.
- GitHub Container Registry.
- Corporate Harbor Registry.

### Image Tagging

```text
engineering-ai-hub-web:1.0.0
engineering-ai-hub-api:1.0.0
engineering-ai-hub-worker:1.0.0

engineering-ai-hub-api:sha-<git-commit>
```

### Requirements

- Immutable release artifacts.
- Commit traceability.
- Image vulnerability scanning.
- Controlled registry access.
- Retention policies.
- Image digest verification.
- Image signing when required.

Produção deverá utilizar imagens identificadas por versão imutável ou digest.

Não utilizar `latest` como referência de implantação em produção.

---

## 24. Kubernetes Architecture

```mermaid
flowchart TD
    INGRESS["Corporate Ingress"]

    subgraph NS["Engineering AI Hub Namespace"]
        WS["Web Service"]
        AS["API Service"]

        W1["Web Pod 1"]
        W2["Web Pod 2"]

        A1["API Pod 1"]
        A2["API Pod 2"]

        B1["Worker Pod 1"]
        B2["Worker Pod 2"]

        INGRESS --> WS
        INGRESS --> AS

        WS --> W1
        WS --> W2

        AS --> A1
        AS --> A2
    end

    A1 --> DB["Managed PostgreSQL"]
    A2 --> DB

    A1 --> REDIS["Managed Redis"]
    A2 --> REDIS

    B1 --> REDIS
    B2 --> REDIS

    B1 --> STORAGE["Object Storage"]
    B2 --> STORAGE
```

A infraestrutura de persistência deverá preferencialmente utilizar serviços gerenciados ou plataformas corporativas existentes.

Não executar PostgreSQL e Redis dentro do cluster de produção sem uma estratégia operacional aprovada.

---

## 25. Kubernetes Namespaces

### Proposed Namespace Convention

```text
engineering-ai-hub-dev
engineering-ai-hub-staging
engineering-ai-hub-prod
```

### Requirements

- Environment isolation.
- Resource quotas.
- Network policies.
- Dedicated service accounts.
- Environment-specific secrets.
- Environment-specific deployment permissions.

Namespaces não deverão ser considerados uma fronteira de isolamento suficiente sem RBAC e políticas de rede adequadas.

---

## 26. Kubernetes Resources

### Web

- Deployment.
- Service.
- HorizontalPodAutoscaler.
- PodDisruptionBudget.
- ConfigMap.
- ServiceAccount.

### API

- Deployment.
- Service.
- HorizontalPodAutoscaler.
- PodDisruptionBudget.
- ConfigMap.
- ServiceAccount.

### Worker

- Deployment.
- ConfigMap.
- ServiceAccount.
- HorizontalPodAutoscaler or KEDA ScaledObject.
- PodDisruptionBudget when appropriate.

### Shared Infrastructure

- Ingress.
- NetworkPolicy.
- ExternalSecret.
- Migration Job.
- ResourceQuota when required.
- LimitRange when required.

Criar recursos adicionais somente quando necessários.

---

## 27. Helm Chart Strategy

Utilizar um Helm Chart principal para a aplicação.

### Chart Structure

```text
engineering-ai-hub/
  Chart.yaml
  values.yaml
  values.schema.json

  templates/
    web-deployment.yaml
    web-service.yaml

    api-deployment.yaml
    api-service.yaml

    worker-deployment.yaml

    ingress.yaml
    configmap.yaml
    serviceaccount.yaml
    networkpolicy.yaml
    migration-job.yaml

    hpa-web.yaml
    hpa-api.yaml
    hpa-worker.yaml

    pdb.yaml
    externalsecret.yaml
```

### Requirements

- Environment-specific overrides.
- Validated values schema.
- Configurable resource limits.
- Configurable replica counts.
- Configurable image repositories and digests.
- Configurable ingress.
- Configurable feature flags.
- Secret references.
- Standard Kubernetes labels.
- Consistent resource naming.

Não armazenar credenciais diretamente nos arquivos de valores.

---

## 28. Proposed Production Helm Values

```yaml
global:
  environment: production

web:
  replicaCount: 2

  image:
    repository: engineering-ai-hub-web
    digest: ""

  resources:
    requests:
      cpu: 100m
      memory: 256Mi
    limits:
      cpu: 500m
      memory: 512Mi

  autoscaling:
    enabled: true
    minReplicas: 2
    maxReplicas: 5
    targetCPUUtilizationPercentage: 70

api:
  replicaCount: 2

  image:
    repository: engineering-ai-hub-api
    digest: ""

  resources:
    requests:
      cpu: 250m
      memory: 512Mi
    limits:
      cpu: "1"
      memory: 1Gi

  autoscaling:
    enabled: true
    minReplicas: 2
    maxReplicas: 5
    targetCPUUtilizationPercentage: 70

worker:
  replicaCount: 1

  image:
    repository: engineering-ai-hub-worker
    digest: ""

  resources:
    requests:
      cpu: 250m
      memory: 512Mi
    limits:
      cpu: "1"
      memory: 2Gi

  concurrency: 3

  autoscaling:
    enabled: false

ingress:
  enabled: true
  className: ""
  host: ""
  tls:
    enabled: true

networkPolicy:
  enabled: true

externalSecrets:
  enabled: false

features:
  externalWrites: false
  liveIntegrations: false
```

Os recursos representam estimativas iniciais de configuração.

Não representam capacidade comprovada.

Ajustar CPU, memória, réplicas e concorrência após testes de carga.

---

## 29. Kubernetes Deployment Strategy

Utilizar RollingUpdate como estratégia inicial.

### Proposed Configuration

```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 1
    maxUnavailable: 0
```

### Requirements

- Readiness probes.
- Graceful termination.
- Backward-compatible application changes.
- Backward-compatible database migrations.
- Controlled rollout.
- Deployment progress monitoring.
- Rollout failure detection.

RollingUpdate não garante ausência de indisponibilidade quando existem incompatibilidades de schema, sessões locais ou conexões persistentes.

Esses cenários deverão ser tratados explicitamente.

---

## 30. Health Checks

### API Health Endpoints

```text
GET /health/live
GET /health/ready
GET /health/startup
```

### Liveness

Verifica se o processo está operacional.

Não deverá depender diretamente de fornecedores externos.

### Readiness

Verifica se a aplicação pode receber tráfego.

Deverá considerar dependências essenciais para o funcionamento do serviço.

### Startup

Verifica se a inicialização foi concluída.

### Proposed Kubernetes Probes

```yaml
startupProbe:
  httpGet:
    path: /health/startup
    port: http
  periodSeconds: 5
  failureThreshold: 30

readinessProbe:
  httpGet:
    path: /health/ready
    port: http
  periodSeconds: 10
  timeoutSeconds: 3
  failureThreshold: 3

livenessProbe:
  httpGet:
    path: /health/live
    port: http
  periodSeconds: 15
  timeoutSeconds: 3
  failureThreshold: 3
```

O Worker deverá possuir mecanismos equivalentes de verificação de saúde.

Não reiniciar containers automaticamente apenas porque um fornecedor de LLM está temporariamente indisponível.

---

## 31. Graceful Shutdown

### Web Application

- Stop accepting new requests.
- Allow bounded completion of active requests.
- Terminate cleanly.

### API Application

- Stop accepting new executions.
- Handle active SSE connections.
- Persist execution state when applicable.
- Release database connections.
- Release Redis connections.
- Flush telemetry within configured limits.

### Worker Application

- Stop consuming new jobs.
- Handle active jobs according to recovery policy.
- Close BullMQ connections.
- Persist required checkpoints.
- Release resources.

### Proposed Termination Grace Period

| Component | Initial Value |
|---|---:|
| Web | 30 seconds |
| API | 60 seconds |
| Worker | 120 seconds |

Os valores deverão ser ajustados ao comportamento real das aplicações.

---

## 32. Horizontal Scaling

### Web Scaling

Escalar conforme:

- CPU utilization.
- Memory utilization.
- HTTP traffic.
- Request latency.

### API Scaling

Escalar conforme:

- CPU utilization.
- Memory utilization.
- Concurrent requests.
- Active SSE connections.
- Agent execution volume.

### Worker Scaling

Escalar conforme:

- Queue backlog.
- Oldest pending job age.
- Processing duration.
- Job concurrency.
- Provider rate limits.

### Scaling Principle

Escalar o Worker não deverá aumentar automaticamente o orçamento permitido para chamadas de IA.

Os limites globais deverão continuar válidos independentemente da quantidade de réplicas.

---

## 33. KEDA Strategy

KEDA poderá ser introduzido quando houver necessidade de escalabilidade baseada em filas.

### Potential Scaling Signals

- Pending indexing jobs.
- Pending ingestion jobs.
- Pending embedding jobs.
- Queue processing latency.

### Requirements

- Approved metrics source.
- Minimum and maximum replicas.
- Controlled scale-down.
- Provider rate limit awareness.
- Global execution budget enforcement.

A métrica deverá representar corretamente a estrutura de filas BullMQ.

Não assumir que o tamanho de uma única lista Redis representa todo o backlog.

KEDA não será obrigatório no primeiro MVP.

---

## 34. PostgreSQL Infrastructure

### Responsibilities

- Organizations.
- Users.
- Projects.
- Integrations.
- Documents.
- Embeddings.
- Conversations.
- Agent executions.
- Tool executions.
- Approval requests.
- Audit events.
- Usage records.

### Production Requirements

- Supported PostgreSQL version.
- Compatible pgvector extension.
- TLS connections.
- Encryption at rest.
- Automated backups.
- Point-in-time recovery when supported.
- Connection monitoring.
- Storage monitoring.
- Restricted database roles.
- Controlled network access.

### Preferred Approach

Utilizar PostgreSQL gerenciado ou serviço corporativo existente.

Validar previamente suporte ao pgvector e permissões necessárias para gerenciamento da extensão.

---

## 35. Database Connection Management

Cada réplica da API e do Worker deverá possuir limites explícitos de conexões.

### Connection Budget

```text
Total Connections =
  API Replicas × API Pool Size
  +
  Worker Replicas × Worker Pool Size
  +
  Administrative Connections
```

### Requirements

- Configure connection pool limits.
- Reserve administrative connections.
- Monitor active connections.
- Avoid unbounded connection creation.
- Validate behavior during horizontal scaling.

PgBouncer poderá ser avaliado quando necessário.

Validar compatibilidade com Prisma, migrations e operações que dependam de sessões antes de introduzir pooling externo.

---

## 36. Database Migration Strategy

Migrations deverão ser executadas através de uma etapa controlada da pipeline.

### Development

```bash
prisma migrate dev
```

### Production

```bash
prisma migrate deploy
```

Os comandos deverão ser encapsulados em scripts do projeto.

### Production Migration Flow

```mermaid
flowchart TD
    A["Approved Release"]
    B["Validate Backup"]
    C["Execute Migration Job"]
    D{"Migration Successful?"}
    E["Deploy Applications"]
    F["Stop Deployment"]
    G["Validate Application Health"]

    A --> B --> C --> D
    D -->|Yes| E --> G
    D -->|No| F
```

### Mandatory Rules

- Never run production migrations from every application replica.
- Never execute database reset in production.
- Never apply destructive changes without approval.
- Never use uncontrolled schema synchronization.
- Validate compatibility between old and new application versions.

Utilizar expand-and-contract migrations quando necessário.

Rollback da aplicação não deverá executar automaticamente rollback destrutivo do banco de dados.

---

## 37. pgvector Infrastructure

### Requirements

- Extension compatibility.
- Embedding dimension validation.
- Vector index management.
- Query performance monitoring.
- Storage capacity monitoring.
- Index maintenance.
- Embedding version tracking.
- Permission-aware retrieval.

### Index Strategy

Iniciar com uma estratégia simples e mensurável.

Avaliar HNSW ou outros índices suportados quando o volume justificar.

### Operational Metrics

- Indexed documents.
- Indexed chunks.
- Stored embeddings.
- Vector index size.
- Retrieval latency.
- Database CPU.
- Database memory.
- Index build duration.

Mudanças de modelo de embedding deverão possuir estratégia de reindexação e migração.

---

## 38. Redis Infrastructure

Redis será utilizado para:

- BullMQ queues.
- Distributed execution state.
- Rate limiting.
- Short-lived cache.
- Execution coordination.
- Distributed locks when required.

### Production Requirements

- Authentication.
- TLS when supported.
- Private network access.
- Persistence appropriate to queue durability.
- Memory monitoring.
- Connection monitoring.
- Controlled failover.
- Key namespace isolation.

### Queue and Cache Isolation

Preferir instâncias separadas para filas e cache quando os requisitos operacionais forem diferentes.

A instância utilizada pelo BullMQ deverá evitar políticas de eviction que possam remover chaves essenciais das filas.

### Important Rule

Redis não deverá substituir PostgreSQL como fonte permanente de auditoria ou dados de negócio.

---

## 39. Object Storage

Object storage poderá ser utilizado para:

- Approved document artifacts.
- Temporary ingestion artifacts.
- Evaluation reports.
- Exported reports.
- Approved processing artifacts.

### Requirements

- Private buckets.
- Encryption at rest.
- TLS connections.
- Restricted access policies.
- Organization and project isolation.
- Object lifecycle policies.
- Temporary signed URLs when appropriate.
- Controlled retention.
- Auditability.

Não armazenar cópias desnecessárias de repositórios ou documentos corporativos.

Não armazenar dados proibidos pela política de segurança.

---

## 40. Networking Architecture

### Inbound Traffic

```text
Corporate User
    ↓
Corporate Network / VPN / Approved Access
    ↓
Ingress Controller
    ↓
Web or API Service
```

### Outbound Traffic

```text
API / Worker
    ↓
Approved Egress Policy
    ↓
Corporate APIs / Approved AI Providers
```

### Requirements

- TLS termination.
- Private infrastructure access.
- Controlled outbound connections.
- Approved external destinations.
- Network segmentation.
- DNS configuration.
- SSRF protection.
- No unnecessary public endpoints.

Não expor PostgreSQL, Redis, MinIO, Langfuse ou ferramentas administrativas diretamente à internet.

---

## 41. Ingress Strategy

Preferir o Ingress Controller já utilizado pela organização.

### Supported Routes

```text
/                 → Next.js Web
/api/v1/*         → NestJS API
```

Health endpoints administrativos poderão permanecer internos.

### Requirements

- HTTPS.
- Approved corporate hostname.
- Request size limits.
- Request timeout configuration.
- Rate limiting when appropriate.
- Secure HTTP headers.
- SSE compatibility.
- Controlled CORS.

A configuração deverá considerar se a organização utiliza Ingress API, Gateway API ou outra solução corporativa.

---

## 42. SSE Infrastructure

O Engineering AI Hub utilizará Server-Sent Events para transmitir respostas e eventos dos agentes.

### Requirements

- Disable incompatible response buffering.
- Support long-lived HTTP connections.
- Configure appropriate idle timeouts.
- Support periodic heartbeat events.
- Handle client reconnection.
- Support event identifiers.
- Enforce session authorization.
- Support execution cancellation.

### Scaling Requirements

A aplicação não deverá depender exclusivamente de memória local para recuperar o estado de uma execução.

Eventos recuperáveis e checkpoints deverão utilizar mecanismos compartilhados quando necessário.

Sticky sessions não deverão ser utilizadas como substituto para persistência e coordenação distribuída.

---

## 43. Network Policies

Implementar políticas de rede baseadas em menor privilégio.

### Web Allowed Communication

- Approved ingress.
- Internal API when required.
- Approved telemetry endpoints.

### API Allowed Communication

- PostgreSQL.
- Redis.
- Approved object storage.
- Approved corporate identity provider.
- Approved AI providers.
- Approved MCP servers.
- Approved corporate APIs.
- Approved telemetry endpoints.

### Worker Allowed Communication

- PostgreSQL.
- Redis.
- Approved object storage.
- Approved embedding providers.
- Approved corporate APIs.
- Approved telemetry endpoints.

Utilizar default-deny quando suportado pela infraestrutura.

A implementação deverá considerar DNS e as capacidades reais do CNI.

Políticas baseadas em domínios poderão exigir egress gateway, proxy ou funcionalidades específicas da plataforma.

---

## 44. Kubernetes Security Context

### Proposed Configuration

```yaml
securityContext:
  runAsNonRoot: true
  seccompProfile:
    type: RuntimeDefault
```

### Container Security Context

```yaml
securityContext:
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop:
      - ALL
```

### Requirements

- Non-root containers.
- No privileged containers.
- No host networking.
- No unnecessary host mounts.
- No unnecessary Linux capabilities.
- Restricted service accounts.
- Read-only filesystem where compatible.

Diretórios temporários necessários deverão utilizar volumes controlados, como `emptyDir`.

Validar necessidades específicas do Next.js e de bibliotecas utilizadas pela aplicação.

---

## 45. Kubernetes Service Accounts

Criar service accounts dedicadas quando necessário.

```text
engineering-ai-hub-web
engineering-ai-hub-api
engineering-ai-hub-worker
```

### Default Configuration

```yaml
automountServiceAccountToken: false
```

Quando Workload Identity ou outra integração exigir tokens projetados, utilizar configuração específica e aprovada.

### DevOps Agent Restrictions

O acesso do DevOps Agent a clusters corporativos deverá utilizar uma identidade independente e restrita.

Permitir exclusivamente operações de leitura autorizadas.

Não conceder:

- cluster-admin.
- Secret access.
- Pod exec.
- Deployment mutation.
- Scaling permissions.
- Rollback permissions.
- Production restart permissions.

A identidade utilizada para implantar o Engineering AI Hub não deverá ser reutilizada pelo DevOps Agent.

---

## 46. Pod Disruption Budgets

Utilizar PodDisruptionBudget para componentes com múltiplas réplicas quando apropriado.

### Proposed API Configuration

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: engineering-ai-hub-api
spec:
  minAvailable: 1
  selector:
    matchLabels:
      app.kubernetes.io/component: api
```

Validar impacto sobre manutenção do cluster.

PodDisruptionBudget não protege contra todas as formas de falha e não substitui uma estratégia de alta disponibilidade.

---

## 47. Corporate Identity Infrastructure

A autenticação deverá utilizar um Identity Provider corporativo aprovado.

### Preferred Approach

Microsoft Entra ID através de OpenID Connect, quando disponível.

### Alternatives

- Keycloak.
- Approved corporate OIDC provider.

### Requirements

- Authorization Code Flow with PKCE.
- Corporate identity validation.
- Session security.
- Environment-specific applications.
- Approved redirect URLs.
- Token validation.
- Role and membership mapping.
- Session expiration.
- Revocation handling.

A autorização de projetos, documentos e ferramentas deverá continuar sendo responsabilidade da aplicação.

Autenticação corporativa não implica acesso automático a todos os recursos.

---

## 48. AI Provider Infrastructure

### Supported Provider Abstraction

- OpenAI.
- Azure OpenAI.
- Anthropic.
- Google Gemini.
- Approved local models.

### Infrastructure Requirements

- Approved provider endpoints.
- Secret-managed credentials.
- Model allowlists.
- Request timeouts.
- Rate limit handling.
- Execution budget enforcement.
- Token usage tracking.
- Approved fallback providers.
- Data classification enforcement.

### Production Restrictions

Não utilizar contas pessoais de fornecedores de IA para processar dados corporativos.

Não habilitar fallback automático para fornecedores não aprovados.

Não enviar código proprietário, logs restritos ou informações pessoais sem autorização.

---

## 49. MCP Deployment Architecture

O MCP Gateway deverá inicialmente executar como módulo interno da API.

```mermaid
flowchart LR
    AGENT["AI Agent"]
    POLICY["Authorization Policy"]
    GATEWAY["MCP Gateway"]
    REGISTRY["Approved Server Registry"]

    AGENT --> POLICY --> GATEWAY
    GATEWAY --> REGISTRY

    GATEWAY --> GIT["Git Providers"]
    GATEWAY --> ADO["Azure DevOps"]
    GATEWAY --> DOCS["Jira / Confluence"]
    GATEWAY --> OBS["OpenObserve"]
    GATEWAY --> K8S["Kubernetes"]
```

### Requirements

- Approved server registry.
- Tool allowlists.
- Scoped credentials.
- Streamable HTTP when appropriate.
- Controlled local stdio transport for development.
- Tool schema validation.
- Connection timeouts.
- Response limits.
- Audit events.
- Authorization enforcement.

Não executar servidores MCP arbitrários instalados automaticamente por agentes.

Servidores MCP dedicados poderão ser implantados separadamente quando houver necessidade comprovada.

---

## 50. Corporate Integration Deployment

Cada integração deverá possuir configuração independente.

### Initial Integration Priorities

- Azure DevOps Repositories or GitHub.
- Confluence or approved documentation source.
- OpenObserve.
- Kubernetes.
- Jenkins.

### Additional Integrations

- GitLab.
- Jira.
- Microsoft Teams.
- Slack.

### Deployment Requirements

- Approved endpoints.
- Approved authentication mechanisms.
- Project-specific authorization.
- Credential references.
- Connectivity validation.
- Rate limit configuration.
- Timeout configuration.
- Auditability.

Integrações deverão permanecer desabilitadas até configuração e autorização explícitas.

---

## 51. Observability Architecture

```mermaid
flowchart TD
    WEB["Next.js"]
    API["NestJS"]
    WORKER["BullMQ Worker"]

    WEB --> OTEL["OpenTelemetry Collector"]
    API --> OTEL
    WORKER --> OTEL

    OTEL --> LOGS["OpenObserve Logs"]
    OTEL --> METRICS["OpenObserve Metrics"]
    OTEL --> TRACES["OpenObserve Traces"]

    API --> LANGFUSE["Langfuse"]

    LOGS --> DASH["Operational Dashboards"]
    METRICS --> DASH
    TRACES --> DASH

    LANGFUSE --> AI["AI Quality and Cost Dashboards"]
```

### Observability Responsibilities

OpenObserve:

- Infrastructure and application logs.
- Operational metrics.
- Distributed traces.
- Operational dashboards.
- Alerts.

Langfuse:

- Agent execution metadata.
- Prompt versions.
- Model usage.
- Token consumption.
- Execution costs.
- Evaluation scores.
- AI workflow traces.

---

## 52. OpenTelemetry Configuration

Instrumentar componentes relevantes da aplicação.

### Proposed Service Names

```text
engineering-ai-hub-web
engineering-ai-hub-api
engineering-ai-hub-worker
```

### Proposed Span Categories

```text
http.request
agent.execute
agent.route
rag.retrieve
rag.rerank
rag.build_context
llm.generate
embedding.generate
mcp.execute_tool
integration.request
worker.process_job
```

### Requirements

- Correlation IDs.
- Trace context propagation.
- Environment metadata.
- Service version metadata.
- Controlled sampling.
- Sensitive data redaction.
- Exporter failure isolation.

Não adicionar prompts completos, credenciais ou conteúdo corporativo restrito como atributos de spans.

---

## 53. OpenObserve Deployment Strategy

Preferir a instância corporativa existente do OpenObserve.

### Engineering AI Hub Telemetry

A plataforma poderá enviar sua própria telemetria para streams autorizados.

### DevOps Agent Integration

O DevOps Agent poderá consultar informações operacionais de sistemas autorizados.

Essas duas responsabilidades deverão possuir credenciais e permissões independentes.

### Proposed Stream Convention

```text
engineering_ai_hub_dev_logs
engineering_ai_hub_staging_logs
engineering_ai_hub_prod_logs
```

Os nomes deverão seguir a convenção corporativa existente.

### Restrictions

- Read-only investigation.
- Bounded time ranges.
- Bounded query results.
- Authorized streams.
- Authorized environments.
- Sensitive data sanitization.
- No unrestricted log ingestion into RAG.

---

## 54. Langfuse Deployment Strategy

### Preferred Options

- Approved managed Langfuse service.
- Existing corporate Langfuse instance.
- Self-hosted Langfuse when justified.

### Responsibilities

- AI tracing.
- Prompt version tracking.
- Agent evaluation.
- Token monitoring.
- Cost monitoring.
- Quality regression analysis.

### Requirements

- Approved data processing configuration.
- Access control.
- Retention policy.
- Sanitization before telemetry export.
- Environment isolation.

Self-hosted Langfuse poderá exigir dependências adicionais conforme a versão utilizada.

Não assumir que PostgreSQL e Redis são suficientes para toda instalação do Langfuse.

Validar a arquitetura oficial antes do provisionamento.

---

## 55. Operational Dashboards

### Application Dashboard

- Request rate.
- HTTP error rate.
- Request latency.
- Active connections.
- CPU utilization.
- Memory utilization.
- Pod restarts.
- Deployment status.

### Knowledge Engine Dashboard

- Indexed repositories.
- Indexed documents.
- Indexed chunks.
- Embedding generation failures.
- Retrieval latency.
- Indexing duration.
- Synchronization backlog.

### AI Dashboard

- Agent execution count.
- Agent success rate.
- Agent latency.
- First-token latency.
- Token consumption.
- Execution costs.
- Tool execution failures.
- Evaluation scores.

### Security Dashboard

- Authorization denials.
- Integration access failures.
- Sensitive data detection.
- Approval requests.
- Blocked tool executions.
- Budget exhaustion events.

Dashboards deverão respeitar autorização e classificação de dados.

---

## 56. Alerting Strategy

### Proposed Alerts

| Alert | Initial Trigger |
|---|---|
| API error rate | Above 5% for 5 minutes |
| API unavailable | No healthy replicas |
| High API latency | P95 above approved threshold |
| Pod restart loop | Repeated unexpected restarts |
| Database storage | Above 80% |
| Database connections | Above 80% of approved capacity |
| Redis memory | Above 80% |
| Queue backlog | Above configured threshold |
| Old pending jobs | Above configured processing SLO |
| AI provider failures | Sustained failure rate |
| AI budget consumption | Above 80% of configured budget |
| Security violation | Confirmed critical policy violation |

Os valores deverão ser calibrados para evitar alertas excessivos.

Alertas deverão possuir responsáveis, severidade e runbooks associados.

---

## 57. CI/CD Strategy

Utilizar preferencialmente a plataforma de CI/CD corporativa existente.

Azure DevOps será a opção inicial proposta.

GitHub Actions poderá ser utilizado em ambientes independentes.

### Pipeline Responsibilities

- Dependency installation.
- Code validation.
- Automated testing.
- Security scanning.
- Application build.
- Container image build.
- Image publishing.
- Migration validation.
- Helm validation.
- Environment deployment.
- Deployment verification.
- Release traceability.

---

## 58. CI/CD Architecture

```mermaid
flowchart TD
    A["Pull Request"]
    B["Lint and Typecheck"]
    C["Automated Tests"]
    D["Security Scanning"]
    E["Application Build"]

    F{"Quality Gates Passed?"}

    G["Merge"]
    H["Build Container Images"]
    I["Scan Images"]
    J["Publish Immutable Images"]

    K["Deploy Development"]
    L["Smoke Tests"]

    M["Deploy Staging"]
    N["Release Validation"]

    O["Human Approval"]
    P["Database Migration"]
    Q["Deploy Production"]
    R["Post-Deployment Validation"]

    A --> B --> C --> D --> E --> F
    F -->|Yes| G
    G --> H --> I --> J
    J --> K --> L --> M --> N
    N --> O --> P --> Q --> R
```

Falhas em quality gates deverão impedir promoção de artefatos.

---

## 59. Pull Request Pipeline

### Mandatory Steps

1. Checkout repository.
2. Configure supported Node.js version.
3. Configure pnpm.
4. Restore dependency cache.
5. Install frozen dependencies.
6. Execute Biome validation.
7. Execute TypeScript validation.
8. Execute unit tests.
9. Execute integration tests.
10. Execute relevant contract tests.
11. Execute deterministic AI tests.
12. Execute secret scanning.
13. Execute dependency scanning.
14. Build affected applications.
15. Execute relevant Playwright tests.
16. Publish validation reports.

### Restrictions

Pull Request pipelines não deverão utilizar credenciais de produção.

Não disponibilizar segredos corporativos para código não confiável.

---

## 60. Container Build Pipeline

### Build Responsibilities

- Build web image.
- Build API image.
- Build Worker image.
- Generate immutable image tags.
- Scan container images.
- Generate SBOM when required.
- Sign images when required.
- Publish approved artifacts.
- Record image digests.

### Artifact Promotion

A mesma imagem aprovada deverá ser promovida entre ambientes quando a arquitetura de configuração permitir.

Evitar rebuild de artefatos durante promoção.

Configurações específicas de ambiente deverão ser fornecidas preferencialmente em runtime.

---

## 61. Deployment Pipeline

### Development

- Automatic deployment after approved merge when configured.
- Database migration validation.
- Helm deployment.
- Smoke tests.

### Staging

- Controlled artifact promotion.
- Integration validation.
- End-to-end tests.
- Relevant AI evaluations.
- Performance smoke tests.

### Production

- Approved release.
- Required security approvals.
- Backup validation.
- Migration execution.
- Controlled Helm deployment.
- Rollout monitoring.
- Smoke tests.
- Release registration.

Produção deverá exigir aprovação humana conforme políticas corporativas.

---

## 62. Proposed Azure DevOps Pipeline Structure

```text
pipelines/
  azure-pipelines.yml

  templates/
    setup-node.yml
    install-dependencies.yml
    validate-code.yml
    unit-tests.yml
    integration-tests.yml
    e2e-tests.yml
    security-scan.yml
    build-applications.yml
    build-images.yml
    publish-images.yml
    validate-helm.yml
    migrate-database.yml
    deploy-environment.yml
    smoke-tests.yml
```

### Proposed Stages

```text
Validate
Test
Security
Build
Publish
DeployDevelopment
ValidateDevelopment
DeployStaging
ValidateStaging
ApproveProduction
DeployProduction
ValidateProduction
```

A configuração final deverá utilizar service connections, variable groups, environments e mecanismos de aprovação existentes na organização.

Não criar referências fictícias a service connections corporativas.

---

## 63. Helm Deployment Validation

### Proposed Validation Commands

```bash
helm lint infrastructure/helm/engineering-ai-hub
```

```bash
helm template engineering-ai-hub \
  infrastructure/helm/engineering-ai-hub \
  -f infrastructure/environments/development/values.yaml
```

### Additional Validation

- Kubernetes manifest schema validation.
- Policy validation.
- Image reference validation.
- Resource configuration validation.
- Secret reference validation.
- Network policy validation.

A pipeline deverá validar os manifests antes de qualquer implantação.

---

## 64. Release Strategy

Utilizar Semantic Versioning quando aplicável.

```text
MAJOR.MINOR.PATCH
```

### Release Metadata

- Application version.
- Git commit.
- Container image digests.
- Helm Chart version.
- Database migration version.
- Prompt versions.
- Agent versions.
- Evaluation baseline version.
- Deployment environment.
- Deployment timestamp.
- Deployment approver.

Uma release deverá ser rastreável até seus artefatos e validações.

---

## 65. Rollback Strategy

### Application Rollback

A aplicação deverá permitir retorno a uma versão anteriormente aprovada.

### Requirements

- Previous image availability.
- Previous Helm revision availability.
- Database compatibility validation.
- Configuration compatibility validation.
- Human approval.
- Post-rollback validation.

### Database Restrictions

Não assumir que rollback de Helm reverte alterações no banco.

Migrations incompatíveis poderão exigir correção progressiva ou recuperação controlada.

### AI Configuration Rollback

Prompts, configurações de agentes e estratégias RAG deverão possuir versionamento independente quando necessário.

Permitir retorno a configurações anteriormente avaliadas.

---

## 66. Feature Flags

Utilizar feature flags para disponibilização progressiva de funcionalidades.

### Initial Feature Flags

```text
knowledge-agent
onboarding-agent
planning-agent
impact-analyzer
devops-agent
multi-agent-orchestration
live-integrations
external-writes
advanced-evaluations
```

### Requirements

- Environment-specific configuration.
- Project-level enablement when applicable.
- Auditability.
- Controlled rollout.
- Emergency disablement.

Feature flags não deverão substituir controles de autorização.

Desabilitar uma funcionalidade deverá impedir sua execução também no backend.

---

## 67. Emergency Kill Switch

A plataforma deverá permitir desabilitar capacidades específicas durante incidentes.

### Supported Controls

- Disable agent execution.
- Disable individual agent.
- Disable LLM provider.
- Disable MCP server.
- Disable MCP tool.
- Disable integration.
- Disable document ingestion.
- Pause background processing.
- Disable external writes.
- Block new executions.

### Requirements

- Restricted administrative access.
- Audit event generation.
- Distributed configuration propagation.
- Defined handling of active executions.
- Permission revalidation.

O kill switch deverá funcionar independentemente do comportamento do modelo de IA.

---

## 68. Backup Strategy

### PostgreSQL

- Automated backups.
- Encrypted backup storage.
- Point-in-time recovery when supported.
- Controlled retention.
- Periodic restore validation.

### Object Storage

- Versioning when required.
- Lifecycle policies.
- Backup or replication according to data classification.

### Redis

- Persistence according to queue durability requirements.
- Recovery strategy for interrupted jobs.
- Controlled backup when necessary.

### Configuration

- Version-controlled infrastructure.
- Version-controlled Helm Charts.
- Version-controlled prompt configurations.
- Version-controlled agent configurations.
- Version-controlled evaluation datasets.

Não armazenar segredos em backups de configuração não protegidos.

---

## 69. Disaster Recovery

### Proposed Initial Objectives

| Objective | Initial Target |
|---|---|
| Recovery Point Objective | 24 hours |
| Recovery Time Objective | 4 hours |

Os objetivos deverão ser aprovados conforme criticidade e requisitos corporativos.

### Recovery Workflow

```mermaid
flowchart TD
    A["Incident Detected"]
    B["Assess Impact"]
    C["Contain Incident"]
    D["Restore Approved Infrastructure"]
    E["Restore Database"]
    F["Restore Required Artifacts"]
    G["Revalidate Permissions"]
    H["Validate Application"]
    I["Controlled Service Recovery"]
    J["Post-Incident Review"]

    A --> B --> C --> D --> E
    E --> F --> G --> H --> I --> J
```

Após restauração, permissões e integrações deverão ser revalidadas.

Não restaurar automaticamente acesso previamente revogado.

---

## 70. Infrastructure as Code

Terraform poderá ser utilizado para provisionar recursos corporativos quando aprovado.

### Potential Modules

```text
terraform/
  modules/
    kubernetes/
    postgresql/
    redis/
    object-storage/
    container-registry/
    secret-manager/
    networking/
    monitoring/

  environments/
    development/
    staging/
    production/
```

### Requirements

- Remote state management.
- State encryption.
- State locking.
- Restricted state access.
- Reviewed infrastructure plans.
- Human approval for production changes.
- Versioned provider dependencies.

Terraform state poderá conter informações sensíveis.

Não versionar arquivos de estado no repositório.

### Initial Scope

Terraform não será obrigatório na Fase 1.

Preferir infraestrutura corporativa existente antes de provisionar novos recursos.

---

## 71. Cloud Portability

A arquitetura deverá evitar dependência desnecessária de um único fornecedor.

### Azure

| Capability | Possible Service |
|---|---|
| Kubernetes | AKS |
| PostgreSQL | Azure Database for PostgreSQL |
| Redis | Azure Managed Redis |
| Object Storage | Azure Blob Storage through an approved adapter |
| Secrets | Azure Key Vault |
| Registry | Azure Container Registry |
| Identity | Microsoft Entra ID |
| AI | Azure OpenAI |

### AWS

| Capability | Possible Service |
|---|---|
| Kubernetes | EKS |
| PostgreSQL | Amazon RDS |
| Redis | Amazon ElastiCache |
| Object Storage | Amazon S3 |
| Secrets | AWS Secrets Manager |
| Registry | Amazon ECR |
| AI | Amazon Bedrock or approved external providers |

### Google Cloud

| Capability | Possible Service |
|---|---|
| Kubernetes | GKE |
| PostgreSQL | Cloud SQL |
| Redis | Memorystore |
| Object Storage | Cloud Storage through an approved adapter |
| Secrets | Secret Manager |
| Registry | Artifact Registry |
| AI | Vertex AI or approved external providers |

Esses serviços representam alternativas arquiteturais.

Não implementar suporte completo às três clouds inicialmente.

Utilizar a infraestrutura já disponível na organização.

---

## 72. Capacity Planning

### Initial Pilot Assumptions

- Small engineering team.
- Limited number of repositories.
- Controlled document ingestion.
- Limited concurrent AI executions.
- Read-only corporate integrations.
- Controlled evaluation workloads.

### Capacity Dimensions

- Number of organizations.
- Number of projects.
- Number of users.
- Concurrent sessions.
- Concurrent agent executions.
- Number of repositories.
- Repository size.
- Number of indexed documents.
- Number of indexed chunks.
- Embedding dimensions.
- Queue throughput.
- Database connections.
- LLM provider limits.

A capacidade deverá ser determinada através de medições reais.

---

## 73. Proposed Initial Infrastructure Sizing

### Local Development

| Resource | Suggested Capacity |
|---|---|
| CPU | 4–8 cores |
| Memory | 16 GB |
| Available disk | 30–50 GB |

### Corporate Pilot

| Component | Initial Configuration |
|---|---|
| Web | 2 replicas |
| API | 2 replicas |
| Worker | 1 replica |
| PostgreSQL | 2 vCPU / 4–8 GB RAM |
| Redis | 1–2 GB |
| Object Storage | 20–50 GB initial allocation |
| Concurrent AI executions | Configurable, initially limited |

### Notes

Esses valores são referências iniciais para planejamento.

Não constituem garantia de capacidade.

Ambientes self-hosted de OpenObserve, Langfuse ou modelos locais poderão exigir recursos adicionais significativos.

---

## 74. Infrastructure Cost Management

### Cost Categories

- Kubernetes compute.
- PostgreSQL.
- Redis.
- Object storage.
- Network traffic.
- Container registry.
- Observability.
- Backup storage.
- LLM execution.
- Embedding generation.
- AI evaluation.

### Cost Optimization Principles

- Reuse corporate infrastructure.
- Avoid premature microservices.
- Avoid unnecessary dedicated clusters.
- Use incremental indexing.
- Avoid duplicate embeddings.
- Configure data retention.
- Configure telemetry sampling.
- Use approved lightweight models when sufficient.
- Limit execution concurrency.
- Control evaluation frequency.
- Scale Workers according to actual demand.

O custo de IA deverá ser monitorado separadamente do custo de infraestrutura.

---

## 75. AI Budget Infrastructure

### Budget Dimensions

- Organization.
- Project.
- User.
- Agent.
- Provider.
- Model.
- Evaluation environment.

### Requirements

- Atomic budget reservation.
- Concurrent execution limits.
- Token limits.
- Tool execution limits.
- Workflow step limits.
- Request timeout limits.
- Cost tracking.
- Budget exhaustion handling.
- Budget alerts.

Escalabilidade horizontal não deverá permitir ultrapassar limites financeiros configurados.

---

## 76. Infrastructure Security Scanning

### Proposed Tools

- Gitleaks.
- Trivy.
- Semgrep.
- Dependency scanning.
- SBOM generation.
- Kubernetes policy validation.

### Validation Targets

- Source code.
- Dependency manifests.
- Container images.
- Dockerfiles.
- Helm Charts.
- Kubernetes manifests.
- Terraform configuration.
- CI/CD configuration.

Falhas críticas deverão ser tratadas conforme a política corporativa antes da promoção de uma release.

---

## 77. Scheduled Maintenance

### Potential Maintenance Jobs

- Expired session cleanup.
- Expired approval cleanup.
- Temporary artifact cleanup.
- Cache cleanup.
- Permission synchronization.
- Incremental repository synchronization.
- Document deletion processing.
- Index maintenance.
- Evaluation execution.
- Usage aggregation.

### Requirements

- Idempotent execution.
- Controlled scheduling.
- No unintended overlapping execution.
- Authorization revalidation.
- Execution audit.
- Retry policy.
- Failure monitoring.

Utilizar BullMQ scheduling ou Kubernetes CronJobs conforme a natureza da tarefa.

Não implementar simultaneamente dois agendadores para a mesma responsabilidade.

---

## 78. Kubernetes CronJob Strategy

Quando Kubernetes CronJobs forem necessários, utilizar configurações controladas.

### Proposed Requirements

- Explicit schedule.
- Appropriate timezone.
- Concurrency policy.
- Starting deadline.
- Job timeout.
- Retry limit.
- Job history limits.
- Restricted service account.
- Resource limits.

### Example Use Cases

- Approved periodic maintenance.
- Infrastructure-level cleanup.
- Controlled operational reports.

Sincronizações de conhecimento dependentes do estado da aplicação deverão preferencialmente utilizar a infraestrutura de filas.

---

## 79. Operational Runbooks

Criar runbooks conforme a plataforma evoluir.

```text
docs/
  runbooks/
    API_UNAVAILABLE.md
    DATABASE_UNAVAILABLE.md
    REDIS_UNAVAILABLE.md
    WORKER_BACKLOG.md
    INDEXING_FAILURE.md
    LLM_PROVIDER_FAILURE.md
    MCP_CONNECTION_FAILURE.md
    OPENOBSERVE_FAILURE.md
    HIGH_AI_COST.md
    SECURITY_INCIDENT.md
    DEPLOYMENT_FAILURE.md
    DATABASE_RECOVERY.md
```

### Runbook Structure

- Incident description.
- Detection signals.
- Impact assessment.
- Authorized diagnostic steps.
- Escalation contacts.
- Approved remediation procedure.
- Recovery validation.
- Post-incident documentation.

Runbooks deverão ser aprovados pelos responsáveis operacionais.

O DevOps Agent poderá auxiliar na investigação, mas não deverá executar alterações de produção automaticamente.

---

## 80. Deployment by Implementation Phase

### Phase 01 — Foundation

- Docker Compose.
- PostgreSQL with pgvector.
- Redis.
- MinIO.
- Environment configuration.
- Initial application Dockerfiles.
- Local startup scripts.
- Basic health checks.
- Initial CI validation.

### Phase 02 — Integration Engine

- Secure integration configuration.
- Credential management abstraction.
- Mock integration services.
- MCP connectivity configuration.
- Controlled outbound connections.

### Phase 03 — Knowledge Engine

- Background indexing infrastructure.
- Embedding provider configuration.
- Queue processing.
- Storage configuration.
- Database vector indexes.

### Phase 04 — Project Knowledge Agent

- Approved LLM provider configuration.
- SSE infrastructure.
- Agent execution monitoring.
- Token and cost tracking.
- Initial AI evaluation infrastructure.

### Phase 05 — Onboarding Agent

- Agent configuration.
- Feature flags.
- Relevant evaluation workloads.

### Phase 06 — Planning Agent

- Approval workflow infrastructure.
- Audit persistence.
- Controlled integration write configuration when approved.

### Phase 07 — Impact Analyzer

- Dependency analysis processing.
- Background analysis queues.
- Resource usage monitoring.

### Phase 08 — DevOps Agent

- OpenObserve integration.
- Restricted Kubernetes connectivity.
- Jenkins connectivity.
- Operational dashboards.
- Incident investigation telemetry.

### Phase 09 — Multi-Agent Orchestration

- Distributed execution state.
- Checkpoint persistence.
- Global concurrency controls.
- Workflow monitoring.
- Distributed budget enforcement.

### Phase 10 — Production Readiness

- Production Helm Charts.
- Kubernetes security policies.
- Production CI/CD.
- Secret management.
- Backup and recovery validation.
- Load testing.
- High availability validation.
- Operational runbooks.
- Corporate approval.

---

## 81. First MVP Infrastructure Scope

O primeiro MVP deverá possuir infraestrutura suficiente para demonstrar o Project Knowledge Agent com segurança.

### Mandatory Infrastructure

- Next.js Web.
- NestJS API.
- BullMQ Worker.
- PostgreSQL.
- pgvector.
- Redis.
- Docker Compose.
- Approved LLM provider or explicit mock.
- Approved embedding provider or explicit mock.
- One approved repository integration.
- One approved documentation source.
- Basic observability.
- Basic CI pipeline.

### Not Required Initially

- Dedicated Kubernetes cluster.
- Terraform provisioning.
- KEDA.
- Service mesh.
- Multi-region infrastructure.
- Advanced disaster recovery automation.
- Self-hosted LLM infrastructure.
- Full multi-cloud support.
- Independent agent microservices.

Esses componentes poderão ser introduzidos conforme necessidade comprovada.

---

## 82. Production Readiness Checklist

### Infrastructure

- [ ] Approved Kubernetes environment.
- [ ] Approved container registry.
- [ ] Validated Helm Charts.
- [ ] Environment isolation.
- [ ] Resource requests and limits.
- [ ] Health probes.
- [ ] Graceful shutdown.
- [ ] Autoscaling configuration.
- [ ] Network policies.

### Security

- [ ] Corporate authentication.
- [ ] Resource authorization.
- [ ] Secret management.
- [ ] TLS configuration.
- [ ] Restricted service accounts.
- [ ] Approved outbound connections.
- [ ] Container security scanning.
- [ ] Dependency security scanning.
- [ ] Sensitive data sanitization.

### Persistence

- [ ] PostgreSQL backup.
- [ ] Database restore validation.
- [ ] Migration validation.
- [ ] pgvector compatibility.
- [ ] Redis persistence strategy.
- [ ] Object storage access policies.

### Operations

- [ ] OpenTelemetry instrumentation.
- [ ] OpenObserve dashboards.
- [ ] Langfuse configuration when approved.
- [ ] Alerting configuration.
- [ ] Operational runbooks.
- [ ] Incident response ownership.
- [ ] AI budget controls.

### Release

- [ ] Automated tests passed.
- [ ] Security tests passed.
- [ ] Relevant AI evaluations passed.
- [ ] Performance targets evaluated.
- [ ] Rollback strategy validated.
- [ ] Production approval obtained.
- [ ] Post-deployment smoke tests passed.

Marcar exclusivamente itens efetivamente validados.

---

## 83. Deployment Definition of Done

Uma implantação somente poderá ser considerada concluída quando:

- [ ] Application artifacts are versioned.
- [ ] Container images are scanned.
- [ ] Configuration is validated.
- [ ] Secrets are securely managed.
- [ ] Database migrations are validated.
- [ ] Deployment completes successfully.
- [ ] Required replicas are healthy.
- [ ] Smoke tests pass.
- [ ] Telemetry is available.
- [ ] Authorization remains enforced.
- [ ] AI execution limits remain enforced.
- [ ] Release metadata is recorded.
- [ ] Known limitations are documented.
- [ ] Implementation status is updated.

Não considerar uma implantação concluída apenas porque os containers foram iniciados.

---

## 84. Claude Code Deployment Instructions

### Before Implementation

1. Read `CLAUDE.md`.
2. Read `AGENTS.md`.
3. Read `PROJECT_SPEC.md`.
4. Read `docs/ARCHITECTURE.md`.
5. Read `docs/SECURITY.md`.
6. Read `docs/TESTING.md`.
7. Read this document.
8. Read `docs/IMPLEMENTATION_STATUS.md`.
9. Identify the authorized implementation phase.
10. Inspect existing infrastructure files.
11. Identify existing deployment conventions.
12. Identify corporate infrastructure restrictions.

### During Implementation

- Implement only the authorized infrastructure scope.
- Reuse existing corporate capabilities.
- Maintain reproducible environments.
- Use versioned infrastructure configuration.
- Validate configuration before execution.
- Avoid unnecessary dependencies.
- Preserve security boundaries.
- Document architectural decisions.

### After Implementation

- Validate Docker configuration.
- Validate Docker Compose configuration.
- Validate application startup.
- Validate health endpoints.
- Validate applicable Helm Charts.
- Execute relevant automated tests.
- Document deployment instructions.
- Record known limitations.
- Update implementation status.

---

## 85. Claude Code Prohibited Actions

Claude Code shall not:

- Deploy to production without explicit authorization.
- Provision paid cloud resources without approval.
- Modify corporate Kubernetes clusters without authorization.
- Create unauthorized service connections.
- Create privileged service accounts.
- Expose administrative services publicly.
- Commit real credentials.
- Disable infrastructure security controls.
- Disable certificate validation to bypass errors.
- Delete database volumes without authorization.
- Reset production databases.
- Execute destructive Terraform operations without approval.
- Modify corporate network policies without authorization.
- Invent successful deployment results.
- Invent infrastructure performance measurements.
- Advance to an unauthorized implementation phase.

Quando existir conflito entre velocidade de implementação e segurança, preservar segurança.

---

## 86. Infrastructure Validation Report

Ao concluir uma atividade de infraestrutura, apresentar:

```markdown
## Infrastructure Validation Report

### Implementation
- Implemented infrastructure
- Modified files
- Architecture decisions

### Local Validation
- Docker build:
- Docker Compose validation:
- Infrastructure startup:
- Application startup:
- Health checks:

### Kubernetes Validation
- Helm lint:
- Helm template:
- Manifest validation:
- Deployment status:

### Security
- Secret management:
- Image scanning:
- Network restrictions:
- Service account restrictions:

### Observability
- Application logs:
- Metrics:
- Distributed traces:
- AI execution telemetry:

### Known Limitations
- Pending configuration
- Required corporate approvals
- Unexecuted validations

### Next Steps
- Recommended next activity
- Required approvals
```

Utilizar estados `PASS`, `FAIL` e `NOT RUN` quando aplicável.

Não inventar resultados.

---

## 87. Infrastructure Architecture Decision Records

### Proposed ADRs

```text
ADR-INFRA-001 - Adopt Docker for application containerization

ADR-INFRA-002 - Adopt Docker Compose for local development

ADR-INFRA-003 - Adopt Kubernetes for corporate deployment

ADR-INFRA-004 - Adopt Helm for deployment configuration

ADR-INFRA-005 - Separate web, API and worker deployment units

ADR-INFRA-006 - Prefer managed PostgreSQL infrastructure

ADR-INFRA-007 - Use Redis and BullMQ for asynchronous processing

ADR-INFRA-008 - Adopt approved object storage abstraction

ADR-INFRA-009 - Adopt corporate secret management

ADR-INFRA-010 - Adopt immutable container artifacts

ADR-INFRA-011 - Adopt controlled database migration jobs

ADR-INFRA-012 - Adopt OpenTelemetry instrumentation

ADR-INFRA-013 - Integrate OpenObserve for operational observability

ADR-INFRA-014 - Integrate Langfuse for AI observability

ADR-INFRA-015 - Require human approval for production deployments

ADR-INFRA-016 - Enforce global AI execution budgets

ADR-INFRA-017 - Adopt progressive infrastructure evolution

ADR-INFRA-018 - Separate deployment identities from agent identities
```

Registrar ADRs conforme as decisões forem aprovadas e implementadas.

---

## 88. Official Documentation References

### Docker

https://docs.docker.com/

### Kubernetes

https://kubernetes.io/docs/

### Helm

https://helm.sh/docs/

### Terraform

https://developer.hashicorp.com/terraform/docs

### Turborepo

https://turborepo.dev/docs

### Next.js

https://nextjs.org/docs

### NestJS

https://docs.nestjs.com/

### Prisma

https://www.prisma.io/docs

### PostgreSQL

https://www.postgresql.org/docs/

### pgvector

https://github.com/pgvector/pgvector

### Redis

https://redis.io/docs/

### BullMQ

https://docs.bullmq.io/

### OpenTelemetry

https://opentelemetry.io/docs/

### OpenObserve

https://openobserve.ai/docs/

### Langfuse

https://langfuse.com/docs

### Azure DevOps

https://learn.microsoft.com/azure/devops/

### External Secrets Operator

https://external-secrets.io/

### KEDA

https://keda.sh/docs/

Consultar documentação oficial e validar compatibilidade antes de provisionar infraestrutura ou instalar dependências.

---

## 89. Related Documents

- `PROJECT_SPEC.md`
- `CLAUDE.md`
- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/SECURITY.md`
- `docs/DATA_MODEL.md`
- `docs/INTEGRATIONS.md`
- `docs/AI_AGENTS.md`
- `docs/RAG_PIPELINE.md`
- `docs/MCP_ARCHITECTURE.md`
- `docs/TESTING.md`
- `docs/ROADMAP.md`
- `docs/IMPLEMENTATION_STATUS.md`

---

## 90. Final Infrastructure Statement

A infraestrutura do Engineering AI Hub deverá evoluir conforme necessidades reais de negócio e operação.

O ambiente local deverá ser simples.

A implantação deverá ser reproduzível.

A infraestrutura deverá ser segura.

Os agentes deverão respeitar limites operacionais.

As integrações deverão possuir autorização explícita.

Os custos deverão ser mensuráveis.

As alterações de produção deverão ser controladas.

Every deployment must be traceable.

Every secret must be protected.

Every infrastructure change must be authorized.

Every execution must respect its operational budget.

Every production release must be validated.

Start simple.

Scale when necessary.

Automate responsibly.

Security before deployment.

Observability before scale.

Validation before production.