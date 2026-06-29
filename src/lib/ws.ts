import { getToken } from './auth';

/**
 * 计算后端 WebSocket URL。
 *
 * 解析优先级：
 *   1. NEXT_PUBLIC_BACKEND_WS_BASE 显式覆盖
 *   2. 从 NEXT_PUBLIC_API_BASE_URL 推导（http→ws，https→wss）
 *   3. 本地开发兜底：前端在 :3001 时直接握手 :8080（Next.js rewrites 不代理 WS，
 *      同源连接会被 dev server 当 HTTP 路由处理而失败）
 *   4. 生产兜底：同源（假设反向代理已处理 WS upgrade）
 */
export function wsBase(): string {
  const wsOverride = process.env.NEXT_PUBLIC_BACKEND_WS_BASE;
  if (wsOverride) return wsOverride.replace(/\/$/, '');

  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (apiBase) {
    return apiBase.replace(/^http(s?):/, 'ws$1:').replace(/\/$/, '');
  }

  if (typeof window === 'undefined') return '';

  const isLocalDev =
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1') &&
    window.location.port === '3001';
  if (isLocalDev) {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.hostname}:8080`;
  }

  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}`;
}

export function chatStreamUrl(repoId: number, sessionId: string): string {
  const url = `${wsBase()}/api/repositories/${repoId}/chat/sessions/${sessionId}/stream`;
  // WebSocket 握手不便设置自定义头，令牌通过 query 参数传递（后端 ?token= 兼容）。
  const token = getToken();
  return token ? `${url}?token=${encodeURIComponent(token)}` : url;
}
