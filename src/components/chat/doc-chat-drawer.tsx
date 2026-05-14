'use client';

import { ChatInput } from '@/components/chat/chat-input';
import { MessageList } from '@/components/chat/message-list';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useChat } from '@/hooks/use-chat';
import { cn } from '@/lib/utils';
import { MessageSquareIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

/**
 * 文档阅读页右侧的"就此文档提问"抽屉。
 * - 打开时若没有会话则自动 createSession（绑定 docId）
 * - 否则选第一条已有会话（保留上下文）
 * - 抽屉关闭时断开 WS（由 useChat 在卸载时清理）
 *
 * 抽屉内的 useChat 会按 docId 过滤会话列表，确保用户只看到当前文档的会话；
 * 外层全局会话列表（chat-public-list 等）保持不过滤，仍可看到所有会话。
 */
export function DocChatDrawer({
  repoId,
  docId,
}: {
  repoId: number;
  docId: number;
}) {
  const t = useTranslations('Chat');
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5">
          <MessageSquareIcon className="size-3.5" />
          <span className="hidden sm:inline">{t('askAboutDoc')}</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        className="flex w-full flex-col gap-0 p-0 sm:max-w-lg"
        side="right"
      >
        <SheetHeader className="border-b">
          <SheetTitle>{t('askPanelTitle')}</SheetTitle>
          <SheetDescription className="sr-only">
            {t('askPanelTitle')}
          </SheetDescription>
        </SheetHeader>
        {/* Only mount chat body when open, so WS only connects on demand */}
        {open && <ChatPanel repoId={repoId} docId={docId} />}
      </SheetContent>
    </Sheet>
  );
}

function ChatPanel({ repoId, docId }: { repoId: number; docId: number }) {
  const t = useTranslations('Chat');
  const chat = useChat(repoId, { docId });
  const bootstrapped = useRef(false);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    (async () => {
      await chat.loadSessions();
      // pick the most recent session if any, else create
      // (we rely on sessions state getting updated by loadSessions)
    })();
  }, [chat.loadSessions]);

  // After sessions load, pick or create
  // 注意：依赖项不能包含整个 chat 对象——useChat 每次渲染都返回新引用，
  // 会让本 effect 在 currentSession setState 还没 flush 的瞬间被重复触发，
  // 造成多次 connect / WebSocket 闪断。只列具体使用到的字段，
  // selectSession / createSession 都是 useCallback 包装的稳定引用。
  useEffect(() => {
    if (chat.currentSession) return;
    if (chat.sessionsLoading) return;
    if (!bootstrapped.current) return;
    if (chat.sessions.length > 0) {
      void chat.selectSession(chat.sessions[0].session_id);
    } else {
      void chat.createSession();
    }
  }, [
    chat.sessions,
    chat.sessionsLoading,
    chat.currentSession,
    chat.selectSession,
    chat.createSession,
  ]);

  const connStatus = chat.connectionStatus;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto p-4">
        <MessageList
          messages={chat.messages}
          loading={chat.messagesLoading}
          onRetry={chat.retry}
        />
        {chat.error && (
          <div className="mt-3 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {chat.error}
          </div>
        )}
      </div>
      <div className="border-t bg-background p-3">
        <ChatInput
          onSend={chat.sendMessage}
          onStop={chat.stop}
          isStreaming={chat.isStreaming}
          disabled={connStatus !== 'connected'}
        />
        <div className="mt-1.5 flex items-center justify-end text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn(
                'inline-block size-1.5 rounded-full',
                connStatus === 'connected' && 'bg-emerald-500',
                connStatus === 'connecting' && 'animate-pulse bg-amber-500',
                connStatus === 'disconnected' && 'bg-muted-foreground/50'
              )}
            />
            {connStatus === 'connecting'
              ? t('connecting')
              : connStatus === 'connected'
                ? t('connected')
                : t('disconnected')}
          </span>
        </div>
      </div>
    </div>
  );
}
