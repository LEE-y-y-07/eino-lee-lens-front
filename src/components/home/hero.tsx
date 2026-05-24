'use client';

import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRouter } from '@/i18n/navigation';
import { repositoryApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRightIcon, ScanLineIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';

/**
 * Hero —— 编辑级不对称布局（去除居中 + 渐变 AI 工具感）
 *
 * 桌面: [大衬线标题 + 副标题 + 输入条] | [实时扫描面板]
 * 移动: 纵向堆叠
 *
 * 视觉关键：
 * - Instrument Serif 衬线大标题 + 一处斜体 cognac 强调
 * - mono "刊号" eyebrow
 * - 终端风输入框（左侧 `$` 提示符 + 闪烁光标）
 * - 模式 segmented：克制的 toggle，不再用两张大卡
 * - 右侧扫描面板：四行进度状态 + 数据流（视觉即说明，不需要解释）
 */
export function Hero() {
  const tHome = useTranslations('Home');
  const tEd = useTranslations('Editorial');
  const tCommon = useTranslations('Common');
  const [url, setUrl] = useState('');
  const [mode, setMode] = useState<'light' | 'deep'>('light');
  const router = useRouter();
  const qc = useQueryClient();

  const addRepo = useMutation({
    mutationFn: (args: { repoUrl: string; mode: 'deep' | 'light' }) =>
      repositoryApi.create({ url: args.repoUrl, generation_mode: args.mode }),
    onSuccess: (repo) => {
      toast.success(repo.name || tCommon('success'));
      qc.invalidateQueries({ queryKey: ['repositories'] });
      setUrl('');
      router.push(`/repo/${repo.id}`);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error(tHome('repoInputPlaceholder'));
      return;
    }
    addRepo.mutate({ repoUrl: trimmed, mode });
  };

  return (
    <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(360px,440px)] lg:gap-16">
          {/* ── 左：标题 + 输入 ── */}
          <div className="flex flex-col">
            <span
              className="editorial-eyebrow [animation:var(--animate-fade-up)]"
            >
              {tEd('heroEyebrow')}
            </span>

            <h1
              className="font-serif-display mt-6 max-w-[16ch] text-balance text-[2.75rem] leading-[1.05] sm:text-[3.5rem] lg:text-[4.25rem] [animation:var(--animate-fade-up)]"
              style={{ animationDelay: '60ms' }}
            >
              {tHome('heroTitle')}
            </h1>

            {/* 衬线斜体 lede：编辑刊物常用的"导语"样式，给标题加情感重音 */}
            <p
              className="font-serif-display mt-4 max-w-xl text-xl italic leading-snug text-primary/90 sm:text-2xl [animation:var(--animate-fade-up)]"
              style={{ animationDelay: '90ms' }}
            >
              {tEd('heroLede')}
            </p>

            <p
              className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-[17px] [animation:var(--animate-fade-up)]"
              style={{ animationDelay: '120ms' }}
            >
              {tHome('heroSubtitle')}
            </p>

            {/* byline + 细线，编辑刊物常见手法 */}
            <div
              className="mt-8 flex items-center gap-3 [animation:var(--animate-fade-up)]"
              style={{ animationDelay: '180ms' }}
            >
              <span className="h-px w-8 bg-foreground/30" />
              <span className="font-numeric text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                {tEd('heroByline')}
              </span>
            </div>

            {/* ── 输入区 ── */}
            <form
              onSubmit={submit}
              className="mt-10 flex flex-col gap-4 [animation:var(--animate-fade-up)]"
              style={{ animationDelay: '240ms' }}
            >
              {/* 终端风输入条：左 $ 提示符 + 单行 mono 输入 */}
              <div
                className={cn(
                  'group relative flex items-center gap-3 rounded-xl border border-border/70 bg-card px-4 py-3 transition-all',
                  'focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20',
                  'shadow-xs',
                )}
              >
                <span
                  aria-hidden
                  className="font-numeric select-none text-sm text-primary"
                >
                  $
                </span>
                <Input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder={tHome('repoInputPlaceholder')}
                  disabled={addRepo.isPending}
                  className="font-numeric h-9 flex-1 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-transparent placeholder:text-muted-foreground/60"
                />
              </div>

              {/* 模式 segmented：两段 toggle，规格小字在下方 */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <ModeSegment
                  selected={mode}
                  onSelect={setMode}
                  disabled={addRepo.isPending}
                  labels={{
                    light: tEd('modeNormalLabel'),
                    deep: tEd('modeDeepLabel'),
                  }}
                />
                <span className="font-numeric text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  {mode === 'light' ? tEd('modeNormalSpec') : tEd('modeDeepSpec')}
                </span>

                <Button
                  type="submit"
                  size="lg"
                  disabled={addRepo.isPending}
                  className="btn-sheen ml-auto h-11 gap-2 px-7 text-sm font-medium tracking-wide"
                >
                  {tHome('analyze')}
                  <ArrowRightIcon className="size-4" />
                </Button>
              </div>
            </form>
          </div>

          {/* ── 右：实时扫描面板 ── */}
          <div
            className="relative [animation:var(--animate-fade-up)]"
            style={{ animationDelay: '300ms' }}
          >
            <ScanPanel waitingHint={!url} />
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ──────────────────────────────────────────────
   ModeSegment：两段切换，克制商务感（无圆角刻意感）
   ────────────────────────────────────────────── */
function ModeSegment({
  selected,
  onSelect,
  disabled,
  labels,
}: {
  selected: 'light' | 'deep';
  onSelect: (m: 'light' | 'deep') => void;
  disabled: boolean;
  labels: { light: string; deep: string };
}) {
  return (
    <div
      role="radiogroup"
      className={cn(
        'inline-flex items-center rounded-lg border border-border/70 bg-card p-0.5 shadow-xs',
        disabled && 'opacity-60',
      )}
    >
      {(['light', 'deep'] as const).map((m) => {
        const active = selected === m;
        return (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onSelect(m)}
            className={cn(
              'relative px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors rounded-md',
              active
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {labels[m]}
          </button>
        );
      })}
    </div>
  );
}

/* ──────────────────────────────────────────────
   ScanPanel：右侧实时扫描装饰
   纯视觉 + 周期性高亮，营造"智能体正在工作"的氛围。
   ────────────────────────────────────────────── */
function ScanPanel({ waitingHint }: { waitingHint: boolean }) {
  const tEd = useTranslations('Editorial');
  // 当前高亮行（0-3 循环），每 1.6s 推进一次
  const [activeIdx, setActiveIdx] = useState(0);
  const lines = [
    tEd('scanLineRepo'),
    tEd('scanLineToc'),
    tEd('scanLineWriting'),
    tEd('scanLineVerify'),
  ];

  useEffect(() => {
    const id = setInterval(
      () => setActiveIdx((i) => (i + 1) % lines.length),
      1600,
    );
    return () => clearInterval(id);
  }, [lines.length]);

  return (
    <div
      className={cn(
        'floating-card relative h-full min-h-[340px] overflow-hidden rounded-2xl border border-border/70 bg-card',
      )}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          '--mx',
          `${((e.clientX - rect.left) / rect.width) * 100}%`,
        );
        e.currentTarget.style.setProperty(
          '--my',
          `${((e.clientY - rect.top) / rect.height) * 100}%`,
        );
      }}
    >
      {/* 顶部刊头条 */}
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
        <span className="font-numeric inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          <ScanLineIcon className="size-3.5 text-primary" />
          {tEd('scanLabel')}
        </span>
        <span className="status-track is-live w-12">
          <span />
        </span>
      </div>

      {/* 状态行表 */}
      <div className="px-5 py-5">
        <ul className="space-y-3">
          {lines.map((line, i) => {
            const active = i === activeIdx;
            const done = i < activeIdx;
            return (
              <li
                key={line}
                className={cn(
                  'font-numeric flex items-center gap-3 text-sm transition-all',
                  active
                    ? 'text-foreground'
                    : done
                      ? 'text-muted-foreground/70'
                      : 'text-muted-foreground/40',
                )}
              >
                <span
                  className={cn(
                    'inline-block size-1.5 rounded-full transition-all',
                    active
                      ? 'bg-primary shadow-[0_0_0_4px_color-mix(in_oklch,var(--primary)_20%,transparent)]'
                      : done
                        ? 'bg-primary/60'
                        : 'bg-foreground/20',
                  )}
                />
                <span className="truncate">
                  {line}
                  {active && <span className="caret-blink" />}
                </span>
                {done && (
                  <span className="ml-auto text-[10px] uppercase tracking-[0.2em] text-primary/70">
                    OK
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        {/* 数据流：mono 字符 ticker，纯氛围装饰 */}
        <div className="mt-7 overflow-hidden border-t border-border/50 pt-4">
          <div className="ticker font-numeric text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
            {[...Array(2)].map((_, repeatI) => (
              <span key={repeatI} className="flex shrink-0 items-center gap-12 pr-12">
                <span>{tEd('tickerArchitecture')}</span>
                <span>·</span>
                <span>{tEd('tickerApiCatalog')}</span>
                <span>·</span>
                <span>{tEd('tickerDataModel')}</span>
                <span>·</span>
                <span>{tEd('tickerBusinessFlow')}</span>
                <span>·</span>
                <span>{tEd('tickerMermaid')}</span>
                <span>·</span>
                <span>{tEd('tickerCitation')}</span>
                <span>·</span>
                <span>{tEd('tickerMcp')}</span>
              </span>
            ))}
          </div>
        </div>

        {waitingHint && (
          <div className="mt-6 rounded-lg border border-dashed border-border/60 bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground">
            {tEd('scanWaiting')}
          </div>
        )}
      </div>
    </div>
  );
}
