'use client';

import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRouter } from '@/i18n/navigation';
import { repositoryApi } from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRightIcon, SparklesIcon } from 'lucide-react';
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
    mutationFn: (repoUrl: string) => repositoryApi.create({ url: repoUrl }),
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
    if (!trimmed) return;
    addRepo.mutate(trimmed);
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
          onSubmit={submit}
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
          <Button
            type="submit"
            size="lg"
            disabled={addRepo.isPending}
            className="h-12 gap-2"
          >
            {tHome('analyze')}
            <ArrowRightIcon className="size-4" />
          </Button>
        </form>
      </Container>
    </section>
  );
}
