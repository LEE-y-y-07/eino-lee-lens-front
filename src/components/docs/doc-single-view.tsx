'use client';

import { DocChatDrawer } from '@/components/chat/doc-chat-drawer';
import { DocEditor } from '@/components/docs/doc-editor';
import { DocRating } from '@/components/docs/doc-rating';
import { DocTokenUsage } from '@/components/docs/doc-token-usage';
import { DocVersionsSheet } from '@/components/docs/doc-versions-sheet';
import { DocViewerLayout } from '@/components/docs/doc-viewer-layout';
import { Markdown } from '@/components/markdown/markdown';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { documentApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import {
  GitBranchIcon,
  GitCommitIcon,
  HistoryIcon,
  PencilIcon,
  XIcon,
} from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

type Mode = 'view' | 'edit';
type Preview = { id: number; version: number; content: string } | null;

export function DocSingleView({
  repoId,
  docId,
}: {
  repoId: number;
  docId: number;
}) {
  const tRepo = useTranslations('Repo');
  const tDoc = useTranslations('Doc');
  const f = useFormatter();

  const [mode, setMode] = useState<Mode>('view');
  const [preview, setPreview] = useState<Preview>(null);

  const q = useQuery({
    queryKey: ['document', docId],
    queryFn: () => documentApi.get(docId),
  });

  const doc = q.data;

  return (
    <DocViewerLayout repoId={repoId} activeDocId={docId}>
      {q.isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-8 w-2/3" />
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

      {doc && (
        <article>
          <header className="mb-6 border-b pb-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h1 className="min-w-0 flex-1 break-words text-3xl font-bold tracking-tight">
                {doc.title || doc.filename}
              </h1>
              {mode === 'view' && (
                <div className="flex flex-wrap items-center gap-2">
                  <DocRating docId={doc.id} />
                  <DocTokenUsage docId={doc.id} />
                  <DocChatDrawer repoId={repoId} docId={doc.id} />
                  <DocVersionsSheet
                    docId={doc.id}
                    currentVersion={doc.version}
                    onPick={(v) => {
                      setPreview(v);
                      setMode('view');
                    }}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5"
                    onClick={() => {
                      setPreview(null);
                      setMode('edit');
                    }}
                  >
                    <PencilIcon className="size-3.5" />
                    <span className="hidden sm:inline">{tDoc('edit')}</span>
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {doc.clone_branch && (
                <span className="inline-flex items-center gap-1">
                  <GitBranchIcon className="size-3.5" />
                  {doc.clone_branch}
                </span>
              )}
              {doc.clone_commit_id && (
                <span className="inline-flex items-center gap-1 font-mono">
                  <GitCommitIcon className="size-3.5" />
                  {doc.clone_commit_id.slice(0, 8)}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <HistoryIcon className="size-3.5" />v{doc.version}
              </span>
              <span>
                {f.dateTime(new Date(doc.updated_at), {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
              </span>
              {doc.is_latest && <Badge variant="secondary">latest</Badge>}
            </div>
          </header>

          {mode === 'edit' ? (
            <DocEditor
              docId={doc.id}
              initialContent={doc.content}
              onCancel={() => setMode('view')}
              onSaved={() => setMode('view')}
            />
          ) : (
            <>
              {preview && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm">
                  <span>
                    {tDoc('previewingBanner', { version: preview.version })}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1"
                    onClick={() => setPreview(null)}
                  >
                    <XIcon className="size-3.5" />
                    {tDoc('backToCurrent')}
                  </Button>
                </div>
              )}
              <Markdown
                content={preview ? preview.content : doc.content}
                docId={doc.id}
              />
            </>
          )}
        </article>
      )}
    </DocViewerLayout>
  );
}
