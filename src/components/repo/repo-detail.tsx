'use client';

import { IncrementalHistoryDrawer } from '@/components/incremental/incremental-history-drawer';
import { Container } from '@/components/layout/container';
import { DocumentList } from '@/components/repo/document-list';
import { RepoActions } from '@/components/repo/repo-actions';
import { RepoMetaCard } from '@/components/repo/repo-meta-card';
import { TaskList } from '@/components/repo/task-list';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { documentApi, repositoryApi, taskApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeftIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function RepoDetail({ id }: { id: number }) {
  const tRepo = useTranslations('Repo');
  const tCommon = useTranslations('Common');

  const repoQ = useQuery({
    queryKey: ['repository', id],
    queryFn: () => repositoryApi.get(id),
    refetchInterval: 3000,
  });
  const tasksQ = useQuery({
    queryKey: ['tasks', id],
    queryFn: () => taskApi.getByRepository(id),
    refetchInterval: 3000,
  });
  const docsQ = useQuery({
    queryKey: ['documents', id],
    queryFn: () => documentApi.getByRepository(id),
    refetchInterval: 5000,
  });

  if (repoQ.isError) {
    return (
      <Container className="py-10">
        <p className="text-sm text-muted-foreground">
          {repoQ.error instanceof Error
            ? repoQ.error.message
            : tRepo('backendNotReady')}
        </p>
      </Container>
    );
  }

  return (
    <Container className="py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href="/">
            <ArrowLeftIcon className="size-4" />
            {tCommon('back')}
          </Link>
        </Button>
      </div>

      <RepoMetaCard repo={repoQ.data} />

      {repoQ.data && <RepoActions repo={repoQ.data} />}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TaskList repoId={id} tasks={tasksQ.data} loading={tasksQ.isLoading} />
        </div>
        <DocumentList
          repoId={id}
          documents={docsQ.data}
          loading={docsQ.isLoading}
        />
      </div>
    </Container>
  );
}
