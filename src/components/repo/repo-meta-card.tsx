'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { RepoStatus, Repository } from '@/lib/types';
import { cn } from '@/lib/utils';
import { GitBranchIcon, GitCommitIcon, HardDriveIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

const statusVariant: Record<RepoStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  cloning: 'secondary',
  ready: 'default',
  analyzing: 'secondary',
  completed: 'default',
  error: 'destructive',
};

export function RepoMetaCard({ repo }: { repo: Repository | null | undefined }) {
  const t = useTranslations('Repo');
  const f = useFormatter();

  if (!repo) return <Skeleton className="h-40 rounded-lg" />;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="truncate text-2xl font-semibold tracking-tight">
                {repo.name}
              </CardTitle>
              <Badge
                variant="outline"
                className={cn(
                  'shrink-0',
                  repo.generation_mode === 'deep'
                    ? 'border-primary/40 text-primary'
                    : 'text-muted-foreground'
                )}
                title={
                  repo.generation_mode === 'deep'
                    ? t('mode_deep_hint')
                    : t('mode_light_hint')
                }
              >
                {repo.generation_mode === 'deep' ? t('mode_deep') : t('mode_light')}
              </Badge>
            </div>
            <CardDescription className="mt-1 break-all text-xs">
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                {repo.url}
              </a>
            </CardDescription>
          </div>
          <Badge variant={statusVariant[repo.status] || 'outline'} className="shrink-0">
            {t(`status_${repo.status}` as 'status_pending')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetaItem
          icon={<GitBranchIcon className="size-3.5" />}
          label={t('branch')}
          value={repo.clone_branch || '—'}
        />
        <MetaItem
          icon={<GitCommitIcon className="size-3.5" />}
          label={t('commit')}
          value={repo.clone_commit_id ? repo.clone_commit_id.slice(0, 8) : '—'}
          mono
        />
        <MetaItem
          icon={<HardDriveIcon className="size-3.5" />}
          label={t('size')}
          value={repo.size_mb ? `${repo.size_mb.toFixed(1)} MB` : '—'}
        />
        <MetaItem
          label={t('updatedAt')}
          value={f.dateTime(new Date(repo.updated_at), {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        />
        {repo.error_msg && (
          <div className="sm:col-span-2 lg:col-span-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {repo.error_msg}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function MetaItem({
  icon,
  label,
  value,
  mono,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className={cn('mt-1 truncate text-sm', mono && 'font-mono')}>{value}</div>
    </div>
  );
}
