'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { incrementalApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { GitCommitIcon, HistoryIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

export function IncrementalHistoryDrawer({ repoId }: { repoId: number }) {
  const t = useTranslations('Incremental');
  const f = useFormatter();
  const [open, setOpen] = useState(false);

  const q = useQuery({
    queryKey: ['incremental-history', repoId],
    queryFn: () => incrementalApi.history(repoId, 50),
    enabled: open,
  });

  const items = q.data ?? [];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5">
          <HistoryIcon className="size-3.5" />
          <span className="hidden sm:inline">{t('title')}</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t('title')}</SheetTitle>
          <SheetDescription>{t('description')}</SheetDescription>
        </SheetHeader>
        <div className="mt-4 flex-1 overflow-y-auto px-4 pb-6">
          {q.isLoading && (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded" />)}
            </div>
          )}
          {!q.isLoading && items.length === 0 && (
            <div className="py-10 text-center text-sm text-muted-foreground">
              {t('empty')}
            </div>
          )}
          <ul className="space-y-2">
            {items.map((h) => (
              <li
                key={h.id}
                className="rounded-md border p-3 text-sm"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <GitCommitIcon className="size-3.5" />
                    <span className="font-mono">
                      {h.base_commit.slice(0, 8)}
                    </span>
                    <span>→</span>
                    <span className="font-mono">
                      {h.latest_commit.slice(0, 8)}
                    </span>
                  </div>
                  <time className="text-xs text-muted-foreground">
                    {f.dateTime(new Date(h.created_at), {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </time>
                </div>
                <div className="flex flex-wrap gap-2">
                  {h.added_dirs > 0 && (
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                      +{h.added_dirs} {t('added')}
                    </Badge>
                  )}
                  {h.updated_dirs > 0 && (
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-700 dark:text-blue-400">
                      ~{h.updated_dirs} {t('updated')}
                    </Badge>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
