'use client';

import { Container } from '@/components/layout/container';
import { DocToc } from '@/components/docs/doc-toc';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { repositoryApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeftIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

interface DocViewerLayoutProps {
  repoId: number;
  activeDocId?: number;
  activeIndex?: boolean;
  children: ReactNode;
}

export function DocViewerLayout({
  repoId,
  activeDocId,
  activeIndex,
  children,
}: DocViewerLayoutProps) {
  const tCommon = useTranslations('Common');
  const repoQ = useQuery({
    queryKey: ['repository', repoId],
    queryFn: () => repositoryApi.get(repoId),
  });

  return (
    <Container className="py-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href={`/repo/${repoId}`}>
            <ArrowLeftIcon className="size-4" />
            {repoQ.data?.name ?? tCommon('back')}
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* navbar 高度 = 4.5rem（py-3 + 内容），与 doc-copilot 等其他 full-height 布局保持一致 */}
        <aside className="lg:sticky lg:top-[4.5rem] lg:self-start lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto">
          <DocToc
            repoId={repoId}
            activeDocId={activeDocId}
            activeIndex={activeIndex}
          />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </Container>
  );
}
