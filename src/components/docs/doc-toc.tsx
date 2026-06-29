'use client';

import { Link, usePathname } from '@/i18n/navigation';
import { documentApi, repositoryApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { FileTextIcon, FolderIcon, LayoutListIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

interface DocTocProps {
  repoId: number;
  activeDocId?: number;
  activeIndex?: boolean;
}

type Tree =
  | { kind: 'leaf'; id: number; title: string; path: string; sortOrder: number }
  | { kind: 'branch'; name: string; path: string; children: Tree[] };

function buildTree(
  docs: { id: number; title: string; filename: string; sort_order: number }[]
): Tree[] {
  const root: Tree[] = [];
  const byPath = new Map<string, Extract<Tree, { kind: 'branch' }>>();

  const sorted = [...docs].sort(
    (a, b) => a.sort_order - b.sort_order || a.id - b.id
  );

  for (const doc of sorted) {
    const segs = (doc.filename || `${doc.id}.md`).split(/[\\/]/).filter(Boolean);
    const fileSeg = segs[segs.length - 1];
    const dirs = segs.slice(0, -1);
    let parent: Tree[] = root;
    let curPath = '';
    for (const dir of dirs) {
      curPath = curPath ? `${curPath}/${dir}` : dir;
      let node = byPath.get(curPath);
      if (!node) {
        node = { kind: 'branch', name: dir, path: curPath, children: [] };
        byPath.set(curPath, node);
        parent.push(node);
      }
      parent = node.children;
    }
    parent.push({
      kind: 'leaf',
      id: doc.id,
      title: doc.title || fileSeg.replace(/\.md$/i, ''),
      path: doc.filename,
      sortOrder: doc.sort_order,
    });
  }
  return root;
}

export function DocToc({ repoId, activeDocId, activeIndex }: DocTocProps) {
  const t = useTranslations('Repo');
  // 复用 ['repository', repoId] 缓存判断生成是否完毕；完成后停止 TOC 轮询。
  const repoQ = useQuery({
    queryKey: ['repository', repoId],
    queryFn: () => repositoryApi.get(repoId),
    staleTime: 30_000,
  });
  const settled =
    repoQ.data?.status === 'completed' || repoQ.data?.status === 'error';
  const query = useQuery({
    queryKey: ['documents', repoId],
    queryFn: () => documentApi.getByRepository(repoId),
    refetchInterval: settled ? false : 5000,
  });

  const tree = useMemo(() => {
    const list = (query.data ?? []).filter((d) => d.is_latest);
    return buildTree(list);
  }, [query.data]);

  return (
    <div className="flex h-full flex-col gap-1">
      <Link
        href={`/repo/${repoId}/index`}
        className={cn(
          'group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors',
          'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          activeIndex && 'bg-accent text-accent-foreground'
        )}
      >
        <LayoutListIcon className="size-4" />
        {t('documents')}
      </Link>
      <div className="mt-1">
        <RenderTree
          tree={tree}
          repoId={repoId}
          activeDocId={activeDocId}
          depth={0}
        />
      </div>
      {!query.isLoading && tree.length === 0 && (
        <div className="px-2 py-6 text-xs text-muted-foreground">
          {t('noDocuments')}
        </div>
      )}
    </div>
  );
}

function RenderTree({
  tree,
  repoId,
  activeDocId,
  depth,
}: {
  tree: Tree[];
  repoId: number;
  activeDocId?: number;
  depth: number;
}) {
  return (
    <ul className={cn('space-y-0.5', depth > 0 && 'ml-3 border-l pl-2')}>
      {tree.map((node) =>
        node.kind === 'branch' ? (
          <li key={`b-${node.path}`}>
            <div className="flex items-center gap-2 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <FolderIcon className="size-3.5" />
              {node.name}
            </div>
            <RenderTree
              tree={node.children}
              repoId={repoId}
              activeDocId={activeDocId}
              depth={depth + 1}
            />
          </li>
        ) : (
          <li key={`l-${node.id}`}>
            <Link
              href={`/repo/${repoId}/doc/${node.id}`}
              className={cn(
                'group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors',
                'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                activeDocId === node.id && 'bg-accent text-accent-foreground font-medium'
              )}
              title={node.path}
            >
              <FileTextIcon className="size-3.5 shrink-0" />
              <span className="truncate">{node.title}</span>
            </Link>
          </li>
        )
      )}
    </ul>
  );
}
