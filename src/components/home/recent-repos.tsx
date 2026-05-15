'use client';

import { Container } from '@/components/layout/container';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { repositoryApi } from '@/lib/api';
import type { RepoStatus, Repository } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { GitBranchIcon, BookOpenIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

const statusVariant: Record<RepoStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  cloning: 'secondary',
  ready: 'default',
  analyzing: 'secondary',
  completed: 'default',
  error: 'destructive',
};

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
              <Skeleton key={i} className="h-36 rounded-lg" />
            ))}
          </div>
        )}

        {isError && (
          <Card>
            <CardContent className="flex items-center justify-center py-10 text-sm text-muted-foreground">
              {t('recentReposError')}
            </CardContent>
          </Card>
        )}

        {data && data.length === 0 && (
          <Card>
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((repo: Repository) => (
              <Link
                key={repo.id}
                href={`/repo/${repo.id}`}
                className="group"
              >
                <Card className="h-full transition-all hover:shadow-md hover:border-primary/40">
                  <CardHeader>
                    <CardTitle className="truncate text-base">
                      {repo.name || repo.url}
                    </CardTitle>
                    <CardDescription className="truncate">
                      {repo.description || repo.url}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between gap-2">
                    <Badge variant={statusVariant[repo.status] || 'outline'}>
                      {tRepo(`status_${repo.status}` as 'status_pending')}
                    </Badge>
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
