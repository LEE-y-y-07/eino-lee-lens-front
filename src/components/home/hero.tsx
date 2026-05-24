'use client';

import { Container } from '@/components/layout/container';
import { Logo } from '@/components/layout/logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRouter } from '@/i18n/navigation';
import { repositoryApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRightIcon, SparklesIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';

export function Hero() {
  const tBrand = useTranslations('Brand');
  const tHome = useTranslations('Home');
  const [url, setUrl] = useState('');
  const [mode, setMode] = useState<'light' | 'deep'>('light');
  const router = useRouter();
  const qc = useQueryClient();

  const addRepo = useMutation({
    mutationFn: (args: { repoUrl: string; mode: 'deep' | 'light' }) =>
      repositoryApi.create({ url: args.repoUrl, generation_mode: args.mode }),
    onSuccess: (repo) => {
      toast.success(tBrand('name'), { description: repo.name });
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
    <section className="relative pt-16 pb-24 sm:pt-24 sm:pb-32">
      <Container className="flex flex-col items-center text-center">
        {/* logo 加缓慢 float 呼吸动画 */}
        <Logo className="size-16 drop-shadow-md sm:size-20 [animation:var(--animate-float)]" />

        {/* 品牌 tagline pill：玻璃质感 + 主色 dot */}
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/60 px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur-sm">
          <SparklesIcon className="size-3.5 text-primary" />
          {tBrand('tagline')}
        </div>

        {/* 标题用渐变文字 + fade-up 入场 */}
        <h1
          className="mt-7 max-w-4xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-gradient-brand [animation:var(--animate-fade-up)]"
        >
          {tHome('heroTitle')}
        </h1>
        <p
          className="mt-5 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg [animation:var(--animate-fade-up)]"
          style={{ animationDelay: '80ms' }}
        >
          {tHome('heroSubtitle')}
        </p>

        <form
          onSubmit={submit}
          className="mt-10 flex w-full max-w-2xl flex-col gap-4 [animation:var(--animate-fade-up)]"
          style={{ animationDelay: '160ms' }}
        >
          <Input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={tHome('repoInputPlaceholder')}
            disabled={addRepo.isPending}
            className="h-12 text-base shadow-xs"
          />

          <div
            role="radiogroup"
            aria-label={tHome('modeGroupLabel')}
            className="grid gap-3 sm:grid-cols-2"
          >
            <ModeCard
              selected={mode === 'light'}
              onSelect={() => setMode('light')}
              title={tHome('analyzeLight')}
              hint={tHome('lightHint')}
              disabled={addRepo.isPending}
            />
            <ModeCard
              selected={mode === 'deep'}
              onSelect={() => setMode('deep')}
              title={tHome('analyzeDeep')}
              hint={tHome('deepHint')}
              disabled={addRepo.isPending}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={addRepo.isPending}
            className="btn-sheen h-12 gap-2 self-center px-10"
          >
            {tHome('analyze')}
            <ArrowRightIcon className="size-4" />
          </Button>
        </form>
      </Container>
    </section>
  );
}

function ModeCard({
  selected,
  onSelect,
  title,
  hint,
  disabled,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  hint: string;
  disabled: boolean;
}) {
  // ModeCard 是按钮形态，复用 .floating-card 浮起 + spotlight 体验
  // 鼠标位置写入 --mx / --my 供 ::after 消费
  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 100;
    const my = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty('--mx', `${mx}%`);
    e.currentTarget.style.setProperty('--my', `${my}%`);
  };

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      onMouseMove={handleMouseMove}
      disabled={disabled}
      className={cn(
        'floating-card group relative flex flex-col gap-2 rounded-lg border bg-card p-4 text-left',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        selected
          ? 'border-primary/60 bg-primary/[0.04] ring-1 ring-primary/30'
          : 'border-border/60',
        disabled && 'cursor-not-allowed opacity-60',
      )}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className={cn(
            'flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors',
            selected
              ? 'border-primary bg-primary'
              : 'border-muted-foreground/40 bg-transparent',
          )}
        >
          {selected && <span className="size-1.5 rounded-full bg-primary-foreground" />}
        </span>
        <span className="text-sm font-semibold">{title}</span>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>
    </button>
  );
}
