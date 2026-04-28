# LeeLens Frontend

> LeeLens 的 Next.js 16 + shadcn/ui 前端。后端位于 [`../leelens-backend`](../leelens-backend)。

## 技术栈

- **框架**：Next.js 16（App Router）+ React 19
- **UI**：shadcn/ui + Radix + Tailwind CSS 4
- **国际化**：next-intl（中/英）
- **主题**：next-themes（明/暗/跟随系统）
- **数据请求**：TanStack Query
- **Markdown**：react-markdown + rehype-highlight + mermaid

## 快速开始

### 环境要求

- Node.js 18+
- pnpm 10+

### 安装 + 启动

```bash
pnpm install
pnpm dev        # 默认 http://localhost:3001
```

### 连接后端

开发环境下：
- HTTP API 通过 `next.config.ts` 中的 `rewrites` 转发到 `http://localhost:8080`
- WebSocket（AI 对话流）**不走 rewrites**，需要通过环境变量直连后端

已在 `.env.local` 预置：
```bash
NEXT_PUBLIC_BACKEND_WS_BASE=ws://localhost:8080
```

生产环境通过 `NEXT_PUBLIC_API_BASE_URL` 覆盖后端地址。

### 构建

```bash
pnpm build
pnpm start      # 生产启动，默认 :3001
```

## 目录结构

```
src/
  app/[locale]/              多语言路由
    page.tsx                 首页（Hero + 仓库列表）
    repo/[id]/               仓库详情
      index/                   文档首页
      doc/[docId]/             单文档
      chat/                    AI 对话
      chat/view/[sid]/         公开会话只读
      chat-public/             公开会话列表
      user-requests/           用户需求
    api-keys/                API Key 管理
    settings/                Settings（Tabs: API Keys / Task Monitor / Agents）
    sync/                    数据同步
    mcp/                     MCP 服务页
  components/
    layout/                  Navbar / Logo / ModeSwitcher / LocaleSwitcher
    ui/                      shadcn UI 组件（56 个）
    markdown/                Markdown / Mermaid / CodeBlock
    repo/                    仓库详情相关
    docs/                    文档查看 / 编辑 / 评分 / 版本
    chat/                    DocCopilot / SessionSidebar / MessageBubble / ...
    api-keys/ sync/ mcp/ agents/ task-monitor/ user-requests/ incremental/
  hooks/                     use-chat / use-scroll / use-mobile / ...
  i18n/                      next-intl routing + navigation + request config
  messages/                  zh.json / en.json
  lib/                       api / types / utils / ws
  styles/                    globals.css（色板 + markdown 样式）
  proxy.ts                   next-intl middleware（Next 16 新规范）
```

## 视觉基线

色板与组件基于 mksaas-frontend 的 shadcn `radix-nova` 样式：
- 主色 `oklch(0.488 0.217 264.376)`（蓝）
- 基色 `neutral`
- 图标库 `lucide`

## 许可证

MIT
