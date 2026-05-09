'use client';

import { ChatInput } from '@/components/chat/chat-input';
import { MessageList } from '@/components/chat/message-list';
import { SessionSidebar } from '@/components/chat/session-sidebar';
import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Link, useRouter } from '@/i18n/navigation';
import { useChat } from '@/hooks/use-chat';
import { cn } from '@/lib/utils';
import { ArrowLeftIcon, GlobeIcon, LockIcon, SparklesIcon, UsersIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

export function DocCopilot({
  repoId,
  initialSessionId,
}: {
  repoId: number;
  initialSessionId?: string;
}) {
  const t = useTranslations('Chat');
  const tCommon = useTranslations('Common');
  const router = useRouter();
  const chat = useChat(repoId);
  const bootstrapped = useRef(false);

  // Initial: load sessions, then pick initialSessionId or create a new one
  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    (async () => {
      await chat.loadSessions();
      if (initialSessionId) {
        await chat.selectSession(initialSessionId);
      }
    })();
  }, [chat, initialSessionId]);

  const handleSelect = async (sessionId: string) => {
    await chat.selectSession(sessionId);
    router.replace(`/repo/${repoId}/chat/${sessionId}`);
  };

  const handleCreate = async () => {
    const s = await chat.createSession();
    if (s) router.replace(`/repo/${repoId}/chat/${s.session_id}`);
  };

  const handleDelete = async (sessionId: string) => {
    await chat.deleteSession(sessionId);
    if (chat.currentSession?.session_id === sessionId) {
      router.replace(`/repo/${repoId}/chat`);
    }
  };

  const connStatus = chat.connectionStatus;
  const statusLabel: Record<typeof connStatus, string> = {
    idle: '',
    connecting: t('connecting'),
    connected: t('connected'),
    disconnected: t('disconnected'),
  };

  return (
    <Container className="flex h-[calc(100vh-4.5rem)] flex-col px-0">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-2 border-b px-4 py-2">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5"
            onClick={() => router.push(`/repo/${repoId}`)}
          >
            <ArrowLeftIcon className="size-4" />
            {tCommon('back')}
          </Button>
          {/* 助手品牌:LEE 小助手 + 副标题(适配中英文 i18n,中文是"LEE 小助手") */}
          <div className="hidden items-center gap-1.5 border-l pl-3 sm:flex">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
              <SparklesIcon className="size-3.5" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">{t('title')}</span>
              <span className="text-[10px] text-muted-foreground">{t('subtitle')}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          {chat.currentSession && (
            <div className="flex items-center gap-1.5">
              {chat.currentSession.visibility === 'public' ? (
                <GlobeIcon className="size-3.5 text-emerald-500" />
              ) : (
                <LockIcon className="size-3.5 text-muted-foreground" />
              )}
              <Label
                htmlFor="vis-switch"
                className="cursor-pointer text-xs text-muted-foreground"
              >
                {t('public')}
              </Label>
              <Switch
                id="vis-switch"
                checked={chat.currentSession.visibility === 'public'}
                onCheckedChange={(c) =>
                  chat.updateVisibility(c ? 'public' : 'private')
                }
              />
            </div>
          )}
          <Button asChild variant="outline" size="sm" className="h-7 gap-1.5">
            <Link href={`/repo/${repoId}/chat-public`}>
              <UsersIcon className="size-3.5" />
              <span className="hidden sm:inline">{t('browsePublic')}</span>
            </Link>
          </Button>
          {statusLabel[connStatus] && (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <span
                className={cn(
                  'inline-block size-1.5 rounded-full',
                  connStatus === 'connected' && 'bg-emerald-500',
                  connStatus === 'connecting' && 'animate-pulse bg-amber-500',
                  connStatus === 'disconnected' && 'bg-muted-foreground/50'
                )}
              />
              {statusLabel[connStatus]}
            </span>
          )}
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden border-r lg:block">
          <SessionSidebar
            sessions={chat.sessions}
            loading={chat.sessionsLoading}
            currentSessionId={chat.currentSession?.session_id}
            onSelect={handleSelect}
            onCreate={handleCreate}
            onDelete={handleDelete}
          />
        </aside>

        <main className="flex min-h-0 flex-col">
          {!chat.currentSession ? (
            <Empty onCreate={handleCreate} />
          ) : (
            <>
              <div className="flex-1 overflow-y-auto px-4 py-6">
                <div className="mx-auto max-w-3xl">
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
              </div>
              <div className="border-t bg-background p-3">
                <div className="mx-auto max-w-3xl">
                  <ChatInput
                    onSend={chat.sendMessage}
                    onStop={chat.stop}
                    isStreaming={chat.isStreaming}
                    disabled={chat.connectionStatus !== 'connected'}
                  />
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </Container>
  );
}

function Empty({ onCreate }: { onCreate: () => void }) {
  const t = useTranslations('Chat');
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="text-base font-medium">{t('pickOrCreate')}</p>
      <Button size="sm" onClick={onCreate}>
        {t('newChat')}
      </Button>
    </div>
  );
}
