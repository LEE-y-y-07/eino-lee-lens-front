'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Document } from '@/lib/types';
import { FileTextIcon, FolderOpenIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

export function DocumentList({
  repoId,
  documents,
  loading,
}: {
  repoId: number;
  documents: Document[] | undefined;
  loading: boolean;
}) {
  const tRepo = useTranslations('Repo');
  const items = useMemo(
    () =>
      (documents ?? [])
        .filter((d) => d.is_latest)
        .sort((a, b) => a.sort_order - b.sort_order),
    [documents]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {tRepo('documents')}
          {documents && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({items.length})
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-8 rounded" />)}
          </div>
        )}
        {!loading && items.length === 0 && (
          <EmptyState
            compact
            icon={FolderOpenIcon}
            title={tRepo('noDocuments')}
            description={tRepo('noDocumentsHint')}
          />
        )}
        {!loading && items.length > 0 && (
          <ul className="divide-y">
            {items.map((doc) => (
                <li key={doc.id}>
                  <Link
                    href={`/repo/${repoId}/doc/${doc.id}`}
                    className="flex items-center gap-3 py-2.5 text-sm transition-colors hover:text-foreground text-muted-foreground"
                  >
                    <FileTextIcon className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">
                      {doc.title || doc.filename || `Doc #${doc.id}`}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
