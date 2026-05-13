'use client';

import { chatApi } from '@/lib/api';
import type {
  ChatMessage,
  ChatSession,
  ClientMessage,
  ServerMessage,
  ToolCall,
} from '@/lib/types';
import { chatStreamUrl } from '@/lib/ws';
import { useCallback, useEffect, useRef, useState } from 'react';

type ConnStatus = 'idle' | 'connecting' | 'connected' | 'disconnected';

interface UseChatReturn {
  sessions: ChatSession[];
  sessionsLoading: boolean;
  currentSession: ChatSession | null;
  messages: ChatMessage[];
  messagesLoading: boolean;
  connectionStatus: ConnStatus;
  isStreaming: boolean;
  error: string | null;

  loadSessions: () => Promise<void>;
  selectSession: (sessionId: string) => Promise<void>;
  createSession: () => Promise<ChatSession | null>;
  deleteSession: (sessionId: string) => Promise<void>;
  updateVisibility: (visibility: 'public' | 'private') => Promise<void>;

  sendMessage: (content: string) => void;
  retry: () => void;
  stop: () => void;
}

function genId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function useChat(
  repoId: number,
  opts?: { docId?: number }
): UseChatReturn {
  const docId = opts?.docId;
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnStatus>('idle');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const placeholderIdRef = useRef<string | null>(null);

  /* ──────── connection ──────── */
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {}
      wsRef.current = null;
    }
    setConnectionStatus('disconnected');
    setIsStreaming(false);
  }, []);

  const applyServerMessage = useCallback((msg: ServerMessage) => {
    switch (msg.type) {
      case 'assistant_start': {
        setIsStreaming(true);
        break;
      }
      case 'thinking_start': {
        const payload = msg.payload as { message_id?: string } | undefined;
        if (!payload?.message_id) break;
        // Bind real message_id to placeholder
        setMessages((prev) => {
          const lastIdx = prev.length - 1;
          if (lastIdx < 0) return prev;
          const last = prev[lastIdx];
          if (!(last.role === 'assistant' && last.isPlaceholder)) return prev;
          placeholderIdRef.current = payload.message_id!;
          const updated: ChatMessage = {
            ...last,
            message_id: payload.message_id!,
            isPlaceholder: false,
            status: 'streaming',
          };
          return [...prev.slice(0, lastIdx), updated];
        });
        break;
      }
      case 'thinking_end': {
        break;
      }
      case 'tool_call': {
        const p = msg.payload as {
          tool_call_id: string;
          tool_name: string;
          arguments: unknown;
        };
        const argsStr =
          typeof p.arguments === 'string' ? p.arguments : JSON.stringify(p.arguments);
        setMessages((prev) => {
          const lastIdx = prev.length - 1;
          if (lastIdx < 0) return prev;
          const last = prev[lastIdx];
          if (last.role !== 'assistant') return prev;
          const existing = last.tool_calls?.some(
            (t) => t.tool_call_id === p.tool_call_id
          );
          if (existing) return prev;
          const tc: ToolCall = {
            id: Date.now(),
            tool_call_id: p.tool_call_id,
            tool_name: p.tool_name,
            arguments: argsStr,
            status: 'running',
            duration_ms: 0,
          };
          const updated: ChatMessage = {
            ...last,
            isPlaceholder: false,
            tool_calls: [...(last.tool_calls || []), tc],
          };
          return [...prev.slice(0, lastIdx), updated];
        });
        break;
      }
      case 'tool_result': {
        const p = msg.payload as {
          tool_call_id: string;
          result: string;
          duration_ms: number;
        };
        setMessages((prev) => {
          const lastIdx = prev.length - 1;
          if (lastIdx < 0) return prev;
          const last = prev[lastIdx];
          if (!last.tool_calls) return prev;
          const tcIdx = last.tool_calls.findIndex(
            (t) => t.tool_call_id === p.tool_call_id
          );
          if (tcIdx < 0) return prev;
          const updatedTc: ToolCall = {
            ...last.tool_calls[tcIdx],
            result: p.result,
            status: 'completed',
            duration_ms: p.duration_ms,
          };
          const updated: ChatMessage = {
            ...last,
            tool_calls: [
              ...last.tool_calls.slice(0, tcIdx),
              updatedTc,
              ...last.tool_calls.slice(tcIdx + 1),
            ],
          };
          return [...prev.slice(0, lastIdx), updated];
        });
        break;
      }
      case 'content_delta': {
        const p = msg.payload as { message_id: string; delta: string };
        setMessages((prev) => {
          // 优先按 message_id 匹配，找不到则按 placeholder，最后兜底取最后一条
          let targetIdx = prev.findIndex((m) => m.message_id === p.message_id);
          if (targetIdx < 0 && placeholderIdRef.current) {
            targetIdx = prev.findIndex(
              (m) => m.message_id === placeholderIdRef.current
            );
          }
          if (targetIdx < 0) targetIdx = prev.length - 1;
          if (targetIdx < 0) return prev;
          const target = prev[targetIdx];
          if (target.role !== 'assistant') return prev;
          const updated: ChatMessage = {
            ...target,
            message_id: p.message_id,
            content: (target.content || '') + p.delta,
            status: 'streaming',
            isPlaceholder: false,
          };
          return [
            ...prev.slice(0, targetIdx),
            updated,
            ...prev.slice(targetIdx + 1),
          ];
        });
        break;
      }
      case 'assistant_end': {
        setIsStreaming(false);
        placeholderIdRef.current = null;
        setMessages((prev) => {
          const lastIdx = prev.length - 1;
          if (lastIdx < 0) return prev;
          const last = prev[lastIdx];
          if (last.role !== 'assistant') return prev;
          return [
            ...prev.slice(0, lastIdx),
            { ...last, status: 'completed' },
          ];
        });
        break;
      }
      case 'stopped': {
        setIsStreaming(false);
        placeholderIdRef.current = null;
        setMessages((prev) => {
          const lastIdx = prev.length - 1;
          if (lastIdx < 0) return prev;
          const last = prev[lastIdx];
          if (last.role !== 'assistant') return prev;
          return [
            ...prev.slice(0, lastIdx),
            { ...last, status: 'stopped' },
          ];
        });
        break;
      }
      case 'error': {
        const p = msg.payload as { message?: string } | undefined;
        setError(p?.message || 'Server error');
        setIsStreaming(false);
        setMessages((prev) => {
          const lastIdx = prev.length - 1;
          if (lastIdx < 0) return prev;
          const last = prev[lastIdx];
          if (last.role !== 'assistant') return prev;
          return [
            ...prev.slice(0, lastIdx),
            { ...last, status: 'error' },
          ];
        });
        break;
      }
    }
  }, []);

  const connect = useCallback(
    (sessionId: string) => {
      disconnect();
      setConnectionStatus('connecting');
      setError(null);
      try {
        const ws = new WebSocket(chatStreamUrl(repoId, sessionId));
        wsRef.current = ws;
        ws.onopen = () => {
          setConnectionStatus('connected');
          setError(null); // 连接成功后清掉前一次失败的错误条，避免与"已连接"状态矛盾
        };
        ws.onmessage = (e) => {
          try {
            const parsed = JSON.parse(e.data) as ServerMessage;
            applyServerMessage(parsed);
          } catch (err) {
            console.error('parse ws msg', err);
          }
        };
        ws.onerror = () => {
          setConnectionStatus('disconnected');
          setError('WebSocket connection error');
        };
        ws.onclose = () => {
          setConnectionStatus('disconnected');
        };
      } catch (e) {
        setConnectionStatus('disconnected');
        setError((e as Error).message);
      }
    },
    [applyServerMessage, disconnect, repoId]
  );

  /* ──────── session mgmt ──────── */
  const loadSessions = useCallback(async () => {
    setSessionsLoading(true);
    try {
      const res = await chatApi.listSessions(repoId, {
        page_size: 50,
        doc_id: docId,
      });
      setSessions(res.items);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSessionsLoading(false);
    }
  }, [repoId, docId]);

  const selectSession = useCallback(
    async (sessionId: string) => {
      setMessagesLoading(true);
      setMessages([]);
      setError(null);
      try {
        const detail = await chatApi.getSession(repoId, sessionId);
        setCurrentSession(detail.session);
        setMessages(detail.messages || []);
        connect(sessionId);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setMessagesLoading(false);
      }
    },
    [connect, repoId]
  );

  const createSession = useCallback(async (): Promise<ChatSession | null> => {
    try {
      const created = await chatApi.createSession(repoId, { doc_id: docId });
      const session: ChatSession = {
        id: Date.now(),
        session_id: created.session_id,
        repo_id: created.repository_id,
        title: '',
        status: 'active',
        visibility: 'private',
        message_count: 0,
        created_at: created.created_at,
        updated_at: created.created_at,
      };
      setSessions((prev) => [session, ...prev]);
      setCurrentSession(session);
      setMessages([]);
      connect(session.session_id);
      return session;
    } catch (e) {
      setError((e as Error).message);
      return null;
    }
  }, [connect, repoId, docId]);

  const deleteSession = useCallback(
    async (sessionId: string) => {
      try {
        await chatApi.deleteSession(repoId, sessionId);
        setSessions((prev) => prev.filter((s) => s.session_id !== sessionId));
        if (currentSession?.session_id === sessionId) {
          disconnect();
          setCurrentSession(null);
          setMessages([]);
        }
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [currentSession?.session_id, disconnect, repoId]
  );

  /* ──────── send/stop ──────── */
  const sendMessage = useCallback(
    (content: string) => {
      const text = content.trim();
      if (!text || !currentSession) return;
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        setError('WebSocket not connected');
        return;
      }
      const placeholderId = genId('msg_asst');
      placeholderIdRef.current = placeholderId;

      const user: ChatMessage = {
        id: Date.now(),
        session_id: currentSession.session_id,
        message_id: genId('msg_user'),
        role: 'user',
        content: text,
        content_type: 'text',
        token_used: 0,
        status: 'completed',
        created_at: new Date().toISOString(),
      };
      const placeholder: ChatMessage = {
        id: Date.now() + 1,
        session_id: currentSession.session_id,
        message_id: placeholderId,
        role: 'assistant',
        content: '',
        content_type: 'text',
        token_used: 0,
        status: 'pending',
        isPlaceholder: true,
        created_at: new Date().toISOString(),
        tool_calls: [],
      };

      setMessages((prev) => [...prev, user, placeholder]);
      setIsStreaming(true);
      const msg: ClientMessage = { type: 'message', content: text, id: genId('client') };
      wsRef.current.send(JSON.stringify(msg));
    },
    [currentSession]
  );

  const stop = useCallback(() => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    const msg: ClientMessage = { type: 'stop', id: genId('client_stop') };
    wsRef.current.send(JSON.stringify(msg));
  }, []);

  const retry = useCallback(() => {
    // Re-send the last user message after trimming trailing assistant turn.
    let lastUserContent = '';
    setMessages((prev) => {
      const list = [...prev];
      let i = list.length - 1;
      while (i >= 0 && list[i].role !== 'user') i--;
      if (i < 0) return prev;
      lastUserContent = list[i].content;
      return list.slice(0, i); // drop user + anything after
    });
    if (lastUserContent) {
      setTimeout(() => sendMessage(lastUserContent), 0);
    }
  }, [sendMessage]);

  const updateVisibility = useCallback(
    async (visibility: 'public' | 'private') => {
      if (!currentSession) return;
      try {
        await chatApi.updateVisibility(
          repoId,
          currentSession.session_id,
          visibility
        );
        setCurrentSession((s) => (s ? { ...s, visibility } : s));
        setSessions((prev) =>
          prev.map((s) =>
            s.session_id === currentSession.session_id
              ? { ...s, visibility }
              : s
          )
        );
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [currentSession, repoId]
  );

  /* ──────── mount/unmount ──────── */
  useEffect(() => {
    return () => disconnect();
  }, [disconnect]);

  return {
    sessions,
    sessionsLoading,
    currentSession,
    messages,
    messagesLoading,
    connectionStatus,
    isStreaming,
    error,
    loadSessions,
    selectSession,
    createSession,
    deleteSession,
    updateVisibility,
    sendMessage,
    retry,
    stop,
  };
}
