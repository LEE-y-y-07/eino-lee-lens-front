import type {
  AgentFile,
  AgentListItem,
  AgentVersionItem,
  APIKey,
  APIKeyListResponse,
  APIKeyStats,
  ChatSession,
  ChatSessionDetail,
  ChatSessionListResponse,
  ChatMessage,
  CreateRepoRequest,
  Document,
  DocumentRatingStats,
  GlobalMonitorData,
  IncrementalUpdateHistory,
  Repository,
  SyncDocumentListItem,
  SyncEventItem,
  SyncListEnvelope,
  SyncRepositoryListItem,
  SyncStartData,
  SyncStatusData,
  SyncTargetItem,
  TaskUsage,
  Task,
  TokenUsageEnvelope,
  UserRequestListResponse,
} from './types';
import { getToken } from './auth';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {}
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const repositoryApi = {
  list: () => request<Repository[]>('/api/repositories'),
  get: (id: number) => request<Repository>(`/api/repositories/${id}`),
  create: (req: CreateRepoRequest) =>
    request<Repository>('/api/repositories', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  delete: (id: number) =>
    request<{ message: string }>(`/api/repositories/${id}`, { method: 'DELETE' }),
  runAll: (id: number) =>
    request<{ message: string }>(`/api/repositories/${id}/run-all`, {
      method: 'POST',
    }),
  clone: (id: number) =>
    request<{ message: string }>(`/api/repositories/${id}/clone`, { method: 'POST' }),
  purgeLocal: (id: number) =>
    request<{ message: string }>(`/api/repositories/${id}/purge-local`, {
      method: 'POST',
    }),
  setReady: (id: number) =>
    request<{ message: string }>(`/api/repositories/${id}/set-ready`, {
      method: 'POST',
    }),
  analyzeDirectory: (id: number) =>
    request<{ message: string }>(`/api/repositories/${id}/directory-analyze`, {
      method: 'POST',
    }),
  analyzeDatabaseModel: (id: number) =>
    request<{ message: string }>(`/api/repositories/${id}/db-model-analyze`, {
      method: 'POST',
    }),
  analyzeAPI: (id: number) =>
    request<{ message: string }>(`/api/repositories/${id}/api-analyze`, {
      method: 'POST',
    }),
  incrementalAnalysis: (id: number) =>
    request<{ message: string }>(
      `/api/repositories/${id}/incremental-analysis`,
      { method: 'POST' }
    ),
  upgradeToDeep: (id: number) =>
    request<{ message: string; reset: number; enqueue_err?: string }>(
      `/api/repositories/${id}/upgrade-to-deep`,
      { method: 'POST' }
    ),
};

export const taskApi = {
  getByRepository: (repoId: number) =>
    request<Task[]>(`/api/repositories/${repoId}/tasks`),
  getStats: (repoId: number) =>
    request<Record<string, number>>(
      `/api/repositories/${repoId}/tasks/stats`
    ),
  pauseAll: (repoId: number) =>
    request<{ message: string; paused: number }>(
      `/api/repositories/${repoId}/tasks/pause-all`,
      { method: 'POST' }
    ),
  resumeAll: (repoId: number) =>
    request<{ message: string; resumed: number }>(
      `/api/repositories/${repoId}/tasks/resume-all`,
      { method: 'POST' }
    ),
  run: (id: number) =>
    request<{ message: string }>(`/api/tasks/${id}/run`, { method: 'POST' }),
  retry: (id: number) =>
    request<{ message: string }>(`/api/tasks/${id}/retry`, { method: 'POST' }),
  enqueue: (id: number) =>
    request<{ message: string }>(`/api/tasks/${id}/enqueue`, { method: 'POST' }),
  regen: (id: number) =>
    request<{ message: string }>(`/api/tasks/${id}/regen`, { method: 'POST' }),
  cancel: (id: number) =>
    request<{ message: string }>(`/api/tasks/${id}/cancel`, { method: 'POST' }),
  reset: (id: number) =>
    request<{ message: string }>(`/api/tasks/${id}/reset`, { method: 'POST' }),
  delete: (id: number) =>
    request<{ message: string }>(`/api/tasks/${id}`, { method: 'DELETE' }),
  monitor: () => request<GlobalMonitorData>('/api/tasks/monitor'),
};

export const documentApi = {
  getByRepository: (repoId: number) =>
    request<Document[]>(`/api/repositories/${repoId}/documents`),
  get: (id: number) => request<Document>(`/api/documents/${id}`),
  getIndex: (repoId: number) =>
    request<{ content: string }>(`/api/repositories/${repoId}/documents/index`),
  getVersions: (id: number) => request<Document[]>(`/api/documents/${id}/versions`),
  update: (id: number, content: string) =>
    request<Document>(`/api/documents/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
  submitRating: (id: number, score: number) =>
    request<DocumentRatingStats>(`/api/documents/${id}/ratings`, {
      method: 'POST',
      body: JSON.stringify({ score }),
    }),
  getRatingStats: (id: number) =>
    request<DocumentRatingStats>(`/api/documents/${id}/ratings/stats`),
  getTokenUsage: (id: number) =>
    request<TokenUsageEnvelope<TaskUsage | null>>(
      `/api/documents/${id}/token-usage`
    ),
  exportZipUrl: (repoId: number) => `/api/repositories/${repoId}/documents/export`,
  exportPdfUrl: (repoId: number) => `/api/repositories/${repoId}/export-pdf`,
  redirectUrl: (docId: number, path: string) =>
    `/api/doc/${docId}/redirect?path=${encodeURIComponent(path)}`,
};

export const apiKeyApi = {
  list: () => request<APIKeyListResponse>('/api/api-keys'),
  get: (id: number) => request<APIKey>(`/api/api-keys/${id}`),
  create: (data: Partial<APIKey>) =>
    request<APIKey>('/api/api-keys', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: Partial<APIKey>) =>
    request<APIKey>(`/api/api-keys/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    request<{ message: string }>(`/api/api-keys/${id}`, { method: 'DELETE' }),
  updateStatus: (id: number, status: 'enabled' | 'disabled') =>
    request<APIKey>(`/api/api-keys/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getStats: () => request<APIKeyStats>('/api/api-keys/stats'),
};

export const chatApi = {
  createSession: (repoId: number, params?: { doc_id?: number }) =>
    request<{ session_id: string; repository_id: number; created_at: string }>(
      `/api/repositories/${repoId}/chat/sessions`,
      {
        method: 'POST',
        body: params?.doc_id
          ? JSON.stringify({ doc_id: params.doc_id })
          : undefined,
      }
    ),
  listSessions: (
    repoId: number,
    params?: { page?: number; page_size?: number; doc_id?: number }
  ) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.page_size) qs.set('page_size', String(params.page_size));
    if (params?.doc_id) qs.set('doc_id', String(params.doc_id));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<ChatSessionListResponse>(
      `/api/repositories/${repoId}/chat/sessions${suffix}`
    );
  },
  listPublicSessions: (
    repoId: number,
    params?: { page?: number; page_size?: number }
  ) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.page_size) qs.set('page_size', String(params.page_size));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<ChatSessionListResponse>(
      `/api/repositories/${repoId}/chat/sessions/public${suffix}`
    );
  },
  getSession: (repoId: number, sessionId: string) =>
    request<ChatSessionDetail>(
      `/api/repositories/${repoId}/chat/sessions/${sessionId}`
    ),
  getSessionView: (repoId: number, sessionId: string) =>
    request<ChatSessionDetail>(
      `/api/repositories/${repoId}/chat/sessions/${sessionId}/view`
    ),
  deleteSession: (repoId: number, sessionId: string) =>
    request<{ message: string }>(
      `/api/repositories/${repoId}/chat/sessions/${sessionId}`,
      { method: 'DELETE' }
    ),
  updateVisibility: (
    repoId: number,
    sessionId: string,
    visibility: 'public' | 'private'
  ) =>
    request<{ session_id: string; visibility: string }>(
      `/api/repositories/${repoId}/chat/sessions/${sessionId}/visibility`,
      { method: 'PUT', body: JSON.stringify({ visibility }) }
    ),
  listMessages: (repoId: number, sessionId: string) =>
    request<ChatMessage[]>(
      `/api/repositories/${repoId}/chat/sessions/${sessionId}/messages`
    ),
};

export const userRequestApi = {
  list: (
    repoId: number,
    params?: { page?: number; page_size?: number; status?: string }
  ) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.page_size) qs.set('page_size', String(params.page_size));
    if (params?.status) qs.set('status', params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<UserRequestListResponse>(
      `/api/repositories/${repoId}/user-requests${suffix}`
    );
  },
  create: (repoId: number, content: string) =>
    request<UserRequestListResponse>(
      `/api/repositories/${repoId}/user-requests`,
      { method: 'POST', body: JSON.stringify({ content }) }
    ),
  delete: (id: number) =>
    request<{ code: number; message: string }>(
      `/api/user-requests/${id}`,
      { method: 'DELETE' }
    ),
};

export const syncApi = {
  start: (
    targetServer: string,
    repositoryId: number,
    documentIds?: number[],
    clearTarget?: boolean
  ) =>
    request<SyncListEnvelope<SyncStartData>>('/api/sync', {
      method: 'POST',
      body: JSON.stringify({
        target_server: targetServer,
        repository_id: repositoryId,
        ...(documentIds && documentIds.length > 0
          ? { document_ids: documentIds }
          : {}),
        ...(clearTarget ? { clear_target: true } : {}),
      }),
    }),
  pull: (
    targetServer: string,
    repositoryId: number,
    documentIds?: number[],
    clearLocal?: boolean
  ) =>
    request<SyncListEnvelope<SyncStartData>>('/api/sync/pull', {
      method: 'POST',
      body: JSON.stringify({
        target_server: targetServer,
        repository_id: repositoryId,
        ...(documentIds && documentIds.length > 0
          ? { document_ids: documentIds }
          : {}),
        ...(clearLocal ? { clear_local: true } : {}),
      }),
    }),
  status: (syncId: string) =>
    request<SyncListEnvelope<SyncStatusData>>(`/api/sync/status/${syncId}`),
  targetList: () =>
    request<SyncListEnvelope<SyncTargetItem[]>>('/api/sync/target-list'),
  targetSave: (url: string) =>
    request<SyncListEnvelope<SyncTargetItem>>('/api/sync/target-save', {
      method: 'POST',
      body: JSON.stringify({ url }),
    }),
  targetDelete: (id: number) =>
    request<SyncListEnvelope<{ id: number }>>('/api/sync/target-delete', {
      method: 'POST',
      body: JSON.stringify({ id }),
    }),
  eventList: (params: {
    repository_id?: number;
    mode?: string;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params.repository_id)
      qs.set('repository_id', String(params.repository_id));
    if (params.mode) qs.set('mode', params.mode);
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<SyncListEnvelope<SyncEventItem[]>>(
      `/api/sync/event-list${suffix}`
    );
  },
  remoteRepositoryList: (targetServer: string) =>
    request<SyncListEnvelope<SyncRepositoryListItem[]>>(
      `${targetServer.replace(/\/$/, '')}/api/sync/repository-list`
    ),
  remoteDocumentList: (targetServer: string, repositoryId: number) =>
    request<SyncListEnvelope<SyncDocumentListItem[]>>(
      `${targetServer.replace(/\/$/, '')}/api/sync/document-list?repository_id=${repositoryId}`
    ),
};

export const incrementalApi = {
  history: (repoId: number, limit = 20) =>
    request<IncrementalUpdateHistory[]>(
      `/api/repositories/${repoId}/incremental-history?limit=${limit}`
    ),
};

export const agentApi = {
  list: () => request<{ agents: AgentListItem[] }>('/api/agents'),
  get: (fileName: string) =>
    request<AgentFile>(`/api/agents/${encodeURIComponent(fileName)}`),
  save: (fileName: string, content: string) =>
    request<{ file_name: string; version: number }>(
      `/api/agents/${encodeURIComponent(fileName)}`,
      { method: 'PUT', body: JSON.stringify({ content }) }
    ),
  versions: (fileName: string) =>
    request<{ versions: AgentVersionItem[] }>(
      `/api/agents/${encodeURIComponent(fileName)}/versions`
    ),
  versionContent: (fileName: string, version: number) =>
    request<{ content: string }>(
      `/api/agents/${encodeURIComponent(fileName)}/versions/${version}`
    ),
  restoreVersion: (fileName: string, version: number) =>
    request<{ file_name: string; version: number }>(
      `/api/agents/${encodeURIComponent(fileName)}/versions/${version}/restore`,
      { method: 'POST' }
    ),
};
