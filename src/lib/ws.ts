/**
 * 计算后端 WebSocket URL。
 * - 客户端从 window.location 推断协议（https→wss, http→ws）
 * - 默认连接到当前 origin（开发时是 :3001，但 Next.js rewrites 不代理 WS）
 * - 因此开发环境建议设置 NEXT_PUBLIC_BACKEND_WS_BASE=ws://localhost:8080
 *   让客户端直接握手后端
 */
export function wsBase(): string {
  const override = process.env.NEXT_PUBLIC_BACKEND_WS_BASE;
  if (override) return override.replace(/\/$/, '');

  if (typeof window === 'undefined') return '';
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}`;
}

export function chatStreamUrl(repoId: number, sessionId: string): string {
  return `${wsBase()}/api/repositories/${repoId}/chat/sessions/${sessionId}/stream`;
}
