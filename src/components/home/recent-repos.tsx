'use client';

import { Container } from '@/components/layout/container';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { repositoryApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { RepoStatus, Repository } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  GitBranchIcon,
  HardDriveIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

/**
 * RecentRepos —— 杂志列表
 *
 * 排版：
 * - 第 1 条置顶大卡（"latest edition"）：横向布局 + 大编号 + 大衬线标题
 * - 第 2 条起改用清单条目：左 0X 编号 / 仓库名 + 描述 / 右 状态进度 + 分支
 * - 状态用 .status-track 进度细线（替代旧版 status dot 的死板填色）
 *
 * 空状态、加载、错误均做新色板适配。
 */

const statusToTone: Record<
  RepoStatus,
  { label: 'idle' | 'live' | 'done' | 'fail'; pct: number }
> = {
  pending: { label: 'idle', pct: 5 },
  cloning: { label: 'live', pct: 0 },
  ready: { label: 'done', pct: 50 },
  analyzing: { label: 'live', pct: 0 },
  completed: { label: 'done', pct: 100 },
  error: { label: 'fail', pct: 100 },
};

export function RecentRepos() {
  const t = useTranslations('Home');
  const tEd = useTranslations('Editorial');
  const tRepo = useTranslations('Repo');
  const { data, isLoading, isError } = useQuery({
    queryKey: ['repositories'],
    queryFn: () => repositoryApi.list(),
  });

  return (
    <section className="relative pb-28">
      <Container>
        <header className="mb-10 flex flex-col gap-3 sm:mb-14 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div>
            <span className="editorial-eyebrow">{tEd('recentReposKicker')}</span>
            <h2 className="font-serif-display mt-4 text-balance text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {t('recentReposTitle')}
            </h2>
            <p className="font-serif-display mt-3 max-w-xl text-lg italic text-primary/85 sm:text-xl">
              {tEd('recentReposLede')}
            </p>
          </div>
        </header>

        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-44 rounded-2xl" />
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
          </div>
        )}

        {isError && (
          <div className="floating-card rounded-2xl border border-destructive/40 bg-card p-8 text-sm text-destructive">
            {t('recentReposError')}
          </div>
        )}

        {data && data.length === 0 && (
          <EmptyEdition
            title={t('recentReposEmpty')}
            hint={t('recentReposEmptyHint')}
          />
        )}

        {data && data.length > 0 && (
          <div className="stagger-fade-up space-y-3">
            {/* 头条卡 */}
            <FeaturedRepo
              repo={data[0]}
              labelLatest={tEd('latestEdition')}
              labelOpen={tEd('viewIssue')}
              labelBranch={tEd('branch')}
              statusLabels={(s) =>
                tRepo(`status_${s}` as 'status_pending')
              }
            />

            {/* 列表条目 */}
            {data.slice(1).map((repo, i) => (
              <RepoListItem
                key={repo.id}
                repo={repo}
                index={i + 2}
                labelBranch={tEd('branch')}
                statusLabel={tRepo(`status_${repo.status}` as 'status_pending')}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

/* ───────────────── 头条卡 ───────────────── */
function FeaturedRepo({
  repo,
  labelLatest,
  labelOpen,
  labelBranch,
  statusLabels,
}: {
  repo: Repository;
  labelLatest: string;
  labelOpen: string;
  labelBranch: string;
  statusLabels: (s: RepoStatus) => string;
}) {
  const tone = statusToTone[repo.status];
  const issueNo = formatIssueNo(repo.created_at, repo.id);

  return (
    <Link
      href={`/repo/${repo.id}`}
      className="group block"
      onMouseMove={(e) => {
        const el = e.currentTarget.firstChild as HTMLElement | null;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty(
          '--mx',
          `${((e.clientX - rect.left) / rect.width) * 100}%`,
        );
        el.style.setProperty(
          '--my',
          `${((e.clientY - rect.top) / rect.height) * 100}%`,
        );
      }}
    >
      <article className="floating-card relative overflow-hidden rounded-2xl border border-border/70 bg-card p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[auto_1fr_auto] lg:items-start lg:gap-10">
          {/* 大编号 */}
          <div className="flex items-baseline gap-3 lg:flex-col lg:items-start lg:gap-1">
            <span className="font-numeric text-[10px] uppercase tracking-[0.22em] text-primary">
              {labelLatest}
            </span>
            <span className="font-serif-display text-5xl leading-none text-foreground/90 sm:text-6xl">
              №{issueNo}
            </span>
          </div>

          {/* 主体 */}
          <div className="min-w-0">
            <h3 className="font-serif-display truncate text-2xl leading-snug sm:text-3xl">
              {repo.name || repo.url}
            </h3>
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground sm:text-base">
              {repo.description || repo.url}
            </p>

            {/* meta 行 */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              <Meta
                icon={<GitBranchIcon className="size-3.5" />}
                label={labelBranch}
                value={repo.clone_branch || '—'}
              />
              {repo.size_mb > 0 && (
                <Meta
                  icon={<HardDriveIcon className="size-3.5" />}
                  label="SIZE"
                  value={`${repo.size_mb.toFixed(1)} MB`}
                />
              )}
              <Meta
                label="STATUS"
                value={statusLabels(repo.status)}
                valueClass={statusValueClass(repo.status)}
              />
            </div>

            {/* 状态进度细线 */}
            <div className="mt-4">
              <StatusTrack tone={tone} />
            </div>
          </div>

          {/* CTA */}
          <div className="flex items-center gap-2 self-start text-sm font-medium text-primary lg:mt-1">
            <span>{labelOpen}</span>
            <ArrowUpRightIcon className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </article>
    </Link>
  );
}

/* ───────────────── 列表条目 ───────────────── */
function RepoListItem({
  repo,
  index,
  labelBranch,
  statusLabel,
}: {
  repo: Repository;
  index: number;
  labelBranch: string;
  statusLabel: string;
}) {
  const tone = statusToTone[repo.status];
  return (
    <Link
      href={`/repo/${repo.id}`}
      className="group block"
      onMouseMove={(e) => {
        const el = e.currentTarget.firstChild as HTMLElement | null;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty(
          '--mx',
          `${((e.clientX - rect.left) / rect.width) * 100}%`,
        );
        el.style.setProperty(
          '--my',
          `${((e.clientY - rect.top) / rect.height) * 100}%`,
        );
      }}
    >
      <article className="floating-card relative grid grid-cols-[auto_1fr_auto] items-center gap-4 overflow-hidden rounded-xl border border-border/60 bg-card px-5 py-4 sm:gap-8">
        <span className="font-numeric text-xs tracking-widest text-muted-foreground sm:text-sm">
          {String(index).padStart(2, '0')}
        </span>

        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h3 className="truncate font-serif-display text-lg leading-tight sm:text-xl">
              {repo.name || repo.url}
            </h3>
            <span className={cn('font-numeric hidden text-[10px] uppercase tracking-[0.18em] sm:inline', statusValueClass(repo.status))}>
              {statusLabel}
            </span>
          </div>
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground sm:text-sm">
            {repo.description || repo.url}
          </p>
          <div className="mt-2 max-w-xs">
            <StatusTrack tone={tone} />
          </div>
        </div>

        <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
          {repo.clone_branch && (
            <>
              <GitBranchIcon className="size-3.5" />
              <span className="font-numeric tracking-wide">
                {repo.clone_branch}
              </span>
              <span className="mx-2 h-3 w-px bg-border" />
            </>
          )}
          <span className="text-primary inline-flex items-center gap-1 font-medium">
            {labelBranch === '' ? '' : null}
            <ArrowUpRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </article>
    </Link>
  );
}

/* ───────────────── 子组件 ───────────────── */
function Meta({
  icon,
  label,
  value,
  valueClass,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <span className="flex items-center gap-1.5">
      {icon && <span className="text-muted-foreground">{icon}</span>}
      <span className="font-numeric text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </span>
      <span className={cn('font-numeric text-xs', valueClass ?? 'text-foreground/80')}>
        {value}
      </span>
    </span>
  );
}

function StatusTrack({
  tone,
}: {
  tone: { label: 'idle' | 'live' | 'done' | 'fail'; pct: number };
}) {
  if (tone.label === 'live') {
    return (
      <div className="status-track is-live">
        <span />
      </div>
    );
  }
  return (
    <div className="status-track">
      <span
        style={{ width: `${tone.pct}%` }}
        className={cn(
          tone.label === 'fail'
            ? 'bg-destructive'
            : tone.label === 'done'
              ? 'bg-primary'
              : 'bg-foreground/30',
        )}
      />
    </div>
  );
}

function statusValueClass(s: RepoStatus) {
  switch (s) {
    case 'completed':
    case 'ready':
      return 'text-primary';
    case 'analyzing':
    case 'cloning':
      return 'text-primary';
    case 'error':
      return 'text-destructive';
    default:
      return 'text-muted-foreground';
  }
}

function formatIssueNo(createdAt: string, id: number): string {
  // 优先用 created_at 的 yymm + 末两位 id 做"刊号"，更像编辑刊
  if (createdAt) {
    const d = new Date(createdAt);
    if (!Number.isNaN(d.getTime())) {
      const yy = String(d.getFullYear()).slice(-2);
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return `${yy}${mm}-${String(id).padStart(2, '0')}`;
    }
  }
  return String(id).padStart(4, '0');
}

function EmptyEdition({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="floating-card relative grid place-items-center rounded-2xl border border-dashed border-border/70 bg-card px-6 py-16 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <BookOpenIcon className="size-5" />
      </span>
      <h3 className="font-serif-display mt-5 text-2xl">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}
