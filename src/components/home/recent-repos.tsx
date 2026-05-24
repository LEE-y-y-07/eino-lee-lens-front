'use client';

import { Container } from '@/components/layout/container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { repositoryApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { RepoStatus, Repository } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { GitBranchIcon, BookOpenIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

/**
 * 状态点颜色映射 —— 替代 Badge 死板的填色块。
 * - completed/ready：绿色
 * - cloning/analyzing：青蓝（主色），并加 pulse 呼吸动画暗示「进行中」
 * - error：红色
 * - 其他（pending）：灰色
 */
const statusDotClass: Record<RepoStatus, string> = {
  pending: 'text-muted-foreground',
  cloning: 'text-primary',
  ready: 'text-emerald-500',
  analyzing: 'text-primary',
  completed: 'text-emerald-500',
  error: 'text-destructive',
};

const statusIsLive = (s: RepoStatus) => s === 'cloning' || s === 'analyzing';

export function RecentRepos() {
  const t = useTranslations('Home');
  const tRepo = useTranslations('Repo');
  const { data, isLoading, isError } = useQuery({
    queryKey: ['repositories'],
    queryFn: () => repositoryApi.list(),
  });

  return (
    <section className="pb-24">
      <Container>
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold tracking-tight">
            {t('recentReposTitle')}
          </h2>
        </div>

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-36 rounded-xl" />
            ))}
          </div>
        )}

        {isError && (
          <Card interactive={false}>
            <CardContent className="flex items-center justify-center py-10 text-sm text-muted-foreground">
              {t('recentReposError')}
            </CardContent>
          </Card>
        )}

        {data && data.length === 0 && (
          <Card interactive={false}>
            <CardContent className="p-6">
              <EmptyState
                icon={BookOpenIcon}
                title={t('recentReposEmpty')}
                description={t('recentReposEmptyHint')}
              />
            </CardContent>
          </Card>
        )}

        {data && data.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger-fade-up">
            {data.map((repo: Repository) => (
              <Link
                key={repo.id}
                href={`/repo/${repo.id}`}
                className="group block"
              >
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="truncate text-base">
                      {repo.name || repo.url}
                    </CardTitle>
                    <CardDescription className="truncate">
                      {repo.description || repo.url}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between gap-2">
                    {/* 状态：dot + 文字（替代 Badge 的死板填色块） */}
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 text-xs font-medium',
                        statusDotClass[repo.status] || 'text-muted-foreground',
                      )}
                    >
                      <span
                        className={cn(
                          'status-dot',
                          statusIsLive(repo.status) && 'is-pulse',
                        )}
                      />
                      <span className="text-foreground/80">
                        {tRepo(`status_${repo.status}` as 'status_pending')}
                      </span>
                    </span>
                    {repo.clone_branch && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <GitBranchIcon className="size-3" />
                        {repo.clone_branch}
                      </span>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
