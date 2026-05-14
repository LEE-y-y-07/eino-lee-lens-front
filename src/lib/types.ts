export interface Repository {
  id: number;
  name: string;
  url: string;
  local_path: string;
  description: string;
  clone_branch: string;
  clone_commit_id: string;
  size_mb: number;
  status: RepoStatus;
  error_msg: string;
  next_update_time?: string;
  today_activity_count?: number;
  last_activity_reset_date?: string;
  created_at: string;
  updated_at: string;
  tasks?: Task[];
  documents?: Document[];
}

export type RepoStatus =
  | 'pending'
  | 'cloning'
  | 'ready'
  | 'analyzing'
  | 'completed'
  | 'error';

export interface CreateRepoRequest {
  url: string;
  name?: string;
  description?: string;
  clone_branch?: string;
  generation_mode?: 'deep' | 'light';
}

export interface Task {
  id: number;
  repository_id: number;
  doc_id: number;
  writer_name: string;
  task_type: string;
  title: string;
  outline: string;
  status: TaskStatus;
  run_after: number;
  error_msg: string;
  sort_order: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export type TaskStatus =
  | 'pending'
  | 'queued'
  | 'running'
  | 'succeeded'
  | 'completed'
  | 'failed'
  | 'canceled'
  | 'paused';

export interface Document {
  id: number;
  repository_id: number;
  task_id: number;
  title: string;
  filename: string;
  content: string;
  sort_order: number;
  version: number;
  is_latest: boolean;
  clone_branch: string;
  clone_commit_id: string;
  created_at: string;
  updated_at: string;
}

export interface APIKey {
  id: number;
  name: string;
  provider: string;
  base_url: string;
  api_key: string;
  model: string;
  priority: number;
  status: APIKeyStatus;
  request_count: number;
  error_count: number;
  last_used_at: string | null;
  rate_limit_reset_at: string | null;
  created_at: string;
  updated_at: string;
}

export type APIKeyStatus = 'enabled' | 'disabled' | 'unavailable';

export interface APIKeyStats {
  total_count: number;
  enabled_count: number;
  disabled_count: number;
  unavailable_count: number;
  total_requests: number;
  total_errors: number;
}

export interface APIKeyListResponse {
  data: APIKey[];
  total: number;
}

export interface DocumentRatingStats {
  average_score: number;
  rating_count: number;
}

export interface TaskUsage {
  id: number;
  task_id: number;
  api_key_name: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  cached_tokens: number;
  reasoning_tokens: number;
  created_at: string;
}

export interface TokenUsageEnvelope<T> {
  code: number;
  message: string;
  data: T;
}

/* ───── User requests ───── */

export type UserRequestStatus = 'pending' | 'processing' | 'completed' | 'rejected';

export interface UserRequest {
  id: number;
  repository_id: number;
  content: string;
  status: UserRequestStatus;
  created_at: string;
  updated_at: string;
}

export interface UserRequestListData {
  list: UserRequest[];
  total: number;
  page: number;
  page_size: number;
}

export interface UserRequestListResponse {
  code: number;
  message: string;
  data: UserRequestListData;
}

/* ───── Global task monitor ───── */

export interface QueueStatus {
  queue_length: number;
  priority_length: number;
  active_workers: number;
  active_repos: number;
}

export interface GlobalMonitorData {
  queue_status: QueueStatus;
  active_tasks: Task[];
  recent_tasks: Task[];
}

/* ───── Chat ───── */

export interface ChatSession {
  id: number;
  session_id: string;
  repo_id: number;
  title: string;
  status: 'active' | 'archived' | 'deleted';
  visibility?: 'public' | 'private';
  created_by?: number;
  message_count?: number;
  created_at: string;
  updated_at: string;
}

export interface ToolCall {
  id: number;
  tool_call_id: string;
  tool_name: string;
  arguments: string;
  result?: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  started_at?: string;
  completed_at?: string;
  duration_ms: number;
}

export interface ChatMessage {
  id: number;
  session_id: string;
  message_id: string;
  parent_id?: string | null;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  content_type: 'text' | 'thinking' | 'tool_call' | 'tool_result';
  tool_calls?: ToolCall[];
  model?: string;
  token_used: number;
  status: 'pending' | 'streaming' | 'completed' | 'stopped' | 'error';
  isPlaceholder?: boolean;
  created_at: string;
  completed_at?: string | null;
}

export type WebSocketServerType =
  | 'assistant_start'
  | 'thinking_start'
  | 'thinking_end'
  | 'tool_call'
  | 'tool_result'
  | 'content_delta'
  | 'assistant_end'
  | 'stopped'
  | 'error';

export interface ServerMessage {
  type: WebSocketServerType;
  id: string;
  timestamp: number;
  payload?: unknown;
}

export interface ClientMessage {
  type: 'message' | 'stop' | 'ping';
  content?: string;
  id: string;
}

export interface ChatSessionListResponse {
  items: ChatSession[];
  total: number;
  page: number;
  page_size: number;
}

export interface ChatSessionDetail {
  session: ChatSession;
  messages: ChatMessage[];
}

/* ───── Sync ───── */

export interface SyncTargetItem {
  id: number;
  url: string;
  created_at: string;
  updated_at: string;
}

export interface SyncRepositoryListItem {
  repository_id: number;
  name: string;
  url: string;
  clone_branch: string;
  status: string;
  updated_at: string;
}

export interface SyncDocumentListItem {
  document_id: number;
  repository_id: number;
  task_id: number;
  title: string;
  status: TaskStatus;
  created_at: string;
}

export interface SyncStartData {
  sync_id: string;
  repository_id: number;
  total_tasks: number;
  status: string;
}

export interface SyncStatusData {
  sync_id: string;
  repository_id: number;
  total_tasks: number;
  completed_tasks: number;
  failed_tasks: number;
  status: string;
  current_task: string;
  started_at: string;
  updated_at: string;
}

export interface SyncEventItem {
  id: number;
  event_type: string;
  repository_id: number;
  repository_name: string;
  doc_id: number;
  target_server: string;
  success: boolean;
  created_at: string;
}

export interface SyncListEnvelope<T> {
  code: string;
  data: T;
}

/* ───── Incremental history ───── */

export interface IncrementalUpdateHistory {
  id: number;
  repository_id: number;
  base_commit: string;
  latest_commit: string;
  added_dirs: number;
  updated_dirs: number;
  created_at: string;
}

/* ───── Agents ───── */

export interface AgentFile {
  file_name: string;
  display_name?: string;
  description?: string;
  content: string;
  updated_at?: string;
}

export interface AgentListItem {
  file_name: string;
  display_name?: string;
  description?: string;
  size?: number;
  updated_at?: string;
}

export interface AgentVersionItem {
  id: number;
  file_name: string;
  version: number;
  saved_at: string;
  source: string;
}

export interface ApiError {
  error: string;
}
