'use client';

import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { useRouter } from '@/i18n/navigation';
import { repositoryApi } from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRightIcon, ChevronDownIcon, SparklesIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';

export function Hero() {
  const tBrand = useTranslations('Brand');
  const tHome = useTranslations('Home');
  const [url, setUrl] = useState('');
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

  const triggerAnalyze = (mode: 'deep' | 'light') => {
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error(tHome('repoInputPlaceholder'));
      return;
    }
    addRepo.mutate({ repoUrl: trimmed, mode });
  };

  const submitDeep = (e: FormEvent) => {
    e.preventDefault();
    triggerAnalyze('deep');
  };

  return (
    <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(circle_at_50%_-10%,oklch(0.488_0.217_264.376/0.18),transparent_50%)]"
      />
      <Container className="flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
          <SparklesIcon className="size-3.5 text-primary" />
          {tBrand('tagline')}
        </div>
        <h1 className="mt-6 text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          {tHome('heroTitle')}
        </h1>
        <p className="mt-5 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">
          {tHome('heroSubtitle')}
        </p>

        <form
          onSubmit={submitDeep}
          className="mt-10 flex w-full max-w-2xl flex-col gap-2 sm:flex-row"
        >
          <Input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={tHome('repoInputPlaceholder')}
            disabled={addRepo.isPending}
            className="h-12 flex-1 text-base"
          />
          {/* 拆分按钮：左半=主操作"深度解读"；右半下拉=切换"轻度解读"。
              hover 即提示各自适用模型，让用户按手头 key 选合适档位。 */}
          <div className="flex">
            <Button
              type="submit"
              size="lg"
              disabled={addRepo.isPending}
              title={tHome('deepHint')}
              className="h-12 gap-2 rounded-r-none border-r border-primary-foreground/20"
            >
              {tHome('analyzeDeep')}
              <ArrowRightIcon className="size-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  size="lg"
                  disabled={addRepo.isPending}
                  className="h-12 rounded-l-none px-3"
                  aria-label="切换解读模式"
                >
                  <ChevronDownIcon className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuItem
                  onClick={() => triggerAnalyze('deep')}
                  className="flex flex-col items-start gap-1 py-3"
                >
                  <span className="text-sm font-semibold">{tHome('analyzeDeep')}</span>
                  <span className="text-xs text-muted-foreground">{tHome('deepHint')}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => triggerAnalyze('light')}
                  className="flex flex-col items-start gap-1 py-3"
                >
                  <span className="text-sm font-semibold">{tHome('analyzeLight')}</span>
                  <span className="text-xs text-muted-foreground">{tHome('lightHint')}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </form>
      </Container>
    </section>
  );
}
