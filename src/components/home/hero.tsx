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
    <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(circle_at_50%_-10%,oklch(0.58_0.18_215/0.18),transparent_50%)]"
      />
      <Container className="flex flex-col items-center text-center">
        <Logo className="size-16 drop-shadow-md sm:size-20" />
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
          <SparklesIcon className="size-3.5 text-primary" />
          {tBrand('tagline')}
        </div>
        <h1 className="mt-6 text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          {tHome('heroTitle')}
        </h1>
        <p className="mt-5 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">
          {tHome('heroSubtitle')}
        </p>

        <form onSubmit={submit} className="mt-10 flex w-full max-w-2xl flex-col gap-4">
          <Input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={tHome('repoInputPlaceholder')}
            disabled={addRepo.isPending}
            className="h-12 text-base"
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
            className="h-12 gap-2 self-center px-10"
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
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        'group relative flex flex-col gap-2 rounded-lg border bg-card p-4 text-left transition-all',
        'hover:border-primary/40 hover:shadow-sm',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        selected
          ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
          : 'border-border',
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
