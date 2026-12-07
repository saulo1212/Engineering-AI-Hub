import type { ConnectionStatus, IntegrationSyncRun, SyncRunStatus } from '@eah/contracts';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary';

export const CONNECTION_STATUS_PRESENTATION: Readonly<
  Record<ConnectionStatus, { label: string; tone: Tone }>
> = {
  NOT_CONFIGURED: { label: 'Não configurada', tone: 'neutral' },
  CONNECTING: { label: 'Aguardando teste', tone: 'primary' },
  CONNECTED: { label: 'Conectada', tone: 'success' },
  DISCONNECTED: { label: 'Desconectada', tone: 'warning' },
  DEGRADED: { label: 'Degradada', tone: 'warning' },
  ERROR: { label: 'Erro', tone: 'danger' },
  DISABLED: { label: 'Desabilitada', tone: 'neutral' },
};

export const SYNC_STATUS_PRESENTATION: Readonly<
  Record<SyncRunStatus, { label: string; tone: Tone }>
> = {
  PENDING: { label: 'Na fila', tone: 'primary' },
  RUNNING: { label: 'Em execução', tone: 'primary' },
  COMPLETED: { label: 'Concluída', tone: 'success' },
  PARTIAL: { label: 'Parcial', tone: 'warning' },
  FAILED: { label: 'Falhou', tone: 'danger' },
  CANCELLED: { label: 'Cancelada', tone: 'neutral' },
};

export const SYNC_TYPE_LABELS: Readonly<Record<IntegrationSyncRun['type'], string>> = {
  DISCOVERY: 'Descoberta de repositórios',
  INCREMENTAL: 'Sincronização incremental',
  FULL: 'Sincronização completa',
  PERMISSIONS: 'Permissões',
};

/**
 * User-facing guidance for the connector error kinds (`ConnectorErrorKind`) and sync
 * codes the API reports. Provider messages never reach the browser; only these codes.
 */
const ERROR_MESSAGES: Readonly<Record<string, string>> = {
  configuration:
    'Configuração inválida: verifique se a variável de credencial está definida no servidor.',
  authentication: 'O provedor recusou a credencial. Gere um novo token e atualize a referência.',
  authorization: 'A credencial não tem permissão para este recurso. Revise os escopos do token.',
  not_found: 'Recurso não encontrado no provedor ou sem acesso para a credencial.',
  rate_limited: 'Limite de requisições do provedor atingido. Tente novamente mais tarde.',
  timeout: 'O provedor não respondeu a tempo. Tente novamente.',
  unavailable: 'O provedor está indisponível no momento. Tente novamente mais tarde.',
  invalid_request: 'O provedor rejeitou a requisição.',
  invalid_response: 'O provedor respondeu em formato inesperado.',
  too_large: 'A resposta do provedor excedeu o limite de tamanho.',
  forbidden_path: 'O conteúdo solicitado é bloqueado pela política de conteúdo.',
  cancelled: 'A operação foi cancelada.',
  internal: 'Falha interna durante a sincronização. Consulte os logs com o suporte.',
};

export function describeErrorCode(code: string): string {
  return ERROR_MESSAGES[code] ?? `Falha não categorizada (${code}).`;
}
