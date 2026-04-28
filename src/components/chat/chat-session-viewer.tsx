'use client';

import { MessageList } from '@/components/chat/message-list';
import { Container } from '@/components/layout/container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { chatApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeftIcon, GlobeIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

export function ChatSessionViewer({
  repoId,
  sessionId,
}: {
  repoId: number;
  sessionId: string;
}) {
  const t = useTranslations('Chat');
  const tCommon = useTranslations('Common');
  const f = useFormatter();

  const q = useQuery({
    queryKey: ['chat-session-view', repoId, sessionId],
    queryFn: () => chatApi.getSessionView(repoId, sessionId),
  });

  return (
    <Container className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href={`/repo/${repoId}/chat-public`}>
            <ArrowLeftIcon className="size-4" />
            {tCommon('back')}
          </Link>
        </Button>
      </div>

      {q.isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      )}

      {q.isError && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {q.error instanceof Error ? q.error.message : t('notFoundOrPrivate')}
        </div>
      )}

      {q.data && (
        <article className="mx-auto max-w-3xl">
          <header className="mb-6 border-b pb-4">
            <div className="flex items-start justify-between gap-2">
              <h1 className="min-w-0 flex-1 text-2xl font-bold tracking-tight">
                {q.data.session.title || t('untitled')}
              </h1>
              <Badge variant="outline" className="gap-1">
                <GlobeIcon className="size-3" />
                {t('public')}
              </Badge>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              {f.dateTime(new Date(q.data.session.updated_at), {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </div>
          </header>
          <MessageList messages={q.data.messages || []} readOnly />
        </article>
      )}
    </Container>
  );
}
