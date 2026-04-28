'use client';

import { DocViewerLayout } from '@/components/docs/doc-viewer-layout';
import { Markdown } from '@/components/markdown/markdown';
import { Skeleton } from '@/components/ui/skeleton';
import { documentApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

export function DocIndexView({ repoId }: { repoId: number }) {
  const tRepo = useTranslations('Repo');
  const q = useQuery({
    queryKey: ['doc-index', repoId],
    queryFn: () => documentApi.getIndex(repoId),
  });

  return (
    <DocViewerLayout repoId={repoId} activeIndex>
      {q.isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      )}
      {q.isError && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {q.error instanceof Error ? q.error.message : tRepo('backendNotReady')}
        </div>
      )}
      {q.data && (
        <article>
          <Markdown content={q.data.content || tRepo('noDocuments')} />
        </article>
      )}
    </DocViewerLayout>
  );
}
