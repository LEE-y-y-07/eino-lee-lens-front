/**
 * 共享访问令牌读取/管理。
 *
 * 取值优先级：localStorage('leelens_token')（运行期可覆盖）> 构建期环境变量
 * NEXT_PUBLIC_API_TOKEN。后端 auth_token 为空时鉴权关闭，前端无 token 也能正常工作。
 */
export function getToken(): string | null {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem('leelens_token');
    if (stored) return stored;
  }
  return process.env.NEXT_PUBLIC_API_TOKEN || null;
}

export function setToken(token: string): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('leelens_token', token);
  }
}

export function clearToken(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('leelens_token');
  }
}
