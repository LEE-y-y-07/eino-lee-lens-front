'use client';

import { Container } from '@/components/layout/container';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { chatApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { MessageSquareIcon, UsersIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

export function ChatPublicList({ repoId }: { repoId: number }) {
  const t = useTranslations('Chat');
  const f = useFormatter();
  const q = useQuery({
    queryKey: ['chat-public', repoId],
    queryFn: () => chatApi.listPublicSessions(repoId, { page_size: 50 }),
  });

  return (
    <Container className="py-8 sm:py-10">
      <div className="mb-6 flex items-center gap-2">
        <UsersIcon className="size-5 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">{t('publicTitle')}</h1>
      </div>

      {q.isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
        </div>
      )}

      {q.isError && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {q.error instanceof Error ? q.error.message : 'Error'}
        </div>
      )}

      {q.data && q.data.items.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center py-10 text-sm text-muted-foreground">
            {t('noPublic')}
          </CardContent>
        </Card>
      )}

      {q.data && q.data.items.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {q.data.items.map((s) => (
            <Link key={s.session_id} href={`/repo/${repoId}/chat/view/${s.session_id}`}>
              <Card className="h-full transition-all hover:border-primary/40 hover:shadow-md">
                <CardHeader>
                  <div className="flex items-start gap-2">
                    <MessageSquareIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <CardTitle className="truncate text-base">
                        {s.title || t('untitled')}
                      </CardTitle>
                      <CardDescription>
                        {f.dateTime(new Date(s.updated_at), {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                        {s.message_count !== undefined &&
                          ` · ${s.message_count} ${t('msgsSuffix')}`}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
