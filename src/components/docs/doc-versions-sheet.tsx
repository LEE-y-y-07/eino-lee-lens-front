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
import { documentApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { HistoryIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

export function DocVersionsSheet({
  docId,
  currentVersion,
  onPick,
}: {
  docId: number;
  currentVersion: number;
  onPick?: (v: { id: number; version: number; content: string }) => void;
}) {
  const t = useTranslations('Doc');
  const f = useFormatter();
  const [open, setOpen] = useState(false);

  const q = useQuery({
    queryKey: ['document-versions', docId],
    queryFn: () => documentApi.getVersions(docId),
    enabled: open,
  });

  const versions = [...(q.data ?? [])].sort((a, b) => b.version - a.version);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5">
          <HistoryIcon className="size-3.5" />
          <span className="hidden sm:inline">{t('versions')}</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t('versionsTitle')}</SheetTitle>
          <SheetDescription>{t('versionsDesc')}</SheetDescription>
        </SheetHeader>
        <div className="mt-6 flex-1 overflow-y-auto px-4 pb-6">
          {q.isLoading && (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded" />)}
            </div>
          )}
          {!q.isLoading && versions.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {t('noVersions')}
            </p>
          )}
          <ul className="space-y-2">
            {versions.map((v) => {
              const isCurrent = v.version === currentVersion;
              return (
                <li
                  key={v.id}
                  className={cn(
                    'rounded-md border p-3 transition-colors',
                    isCurrent && 'border-primary/50 bg-primary/5'
                  )}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">v{v.version}</span>
                      {isCurrent && <Badge variant="outline">{t('current')}</Badge>}
                      {v.is_latest && <Badge variant="secondary">latest</Badge>}
                    </div>
                    <time className="text-xs text-muted-foreground">
                      {f.dateTime(new Date(v.updated_at), {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </time>
                  </div>
                  {v.clone_commit_id && (
                    <div className="mb-2 truncate font-mono text-xs text-muted-foreground">
                      {v.clone_branch} · {v.clone_commit_id.slice(0, 8)}
                    </div>
                  )}
                  {onPick && !isCurrent && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => {
                        onPick({
                          id: v.id,
                          version: v.version,
                          content: v.content,
                        });
                        setOpen(false);
                      }}
                    >
                      {t('preview')}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
