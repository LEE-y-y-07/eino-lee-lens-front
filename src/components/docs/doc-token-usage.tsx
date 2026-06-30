'use client';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { documentApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { CoinsIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function DocTokenUsage({ docId }: { docId: number }) {
  const t = useTranslations('Doc');
  const q = useQuery({
    queryKey: ['document-token-usage', docId],
    queryFn: () => documentApi.getTokenUsage(docId),
  });

  const usage = q.data?.data;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5">
          <CoinsIcon className="size-3.5" />
          <span className="hidden sm:inline">{t('tokens')}</span>
          {usage && (
            <span className="text-xs text-muted-foreground tabular-nums">
              {usage.total_tokens.toLocaleString()}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <h4 className="mb-3 text-sm font-semibold">{t('tokenUsage')}</h4>
        {q.isLoading ? (
          <p className="text-sm text-muted-foreground">...</p>
        ) : !usage ? (
          <p className="text-sm text-muted-foreground">{t('noTokenData')}</p>
        ) : (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <Row label={t('tokenApiKey')} value={usage.api_key_name} />
            <Row label={t('tokenPrompt')} value={usage.prompt_tokens} />
            <Row label={t('tokenCompletion')} value={usage.completion_tokens} />
            <Row label={t('tokenCached')} value={usage.cached_tokens} />
            <Row label={t('tokenReasoning')} value={usage.reasoning_tokens} />
            <Row label={t('tokenTotal')} value={usage.total_tokens} bold />
          </dl>
        )}
      </PopoverContent>
    </Popover>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: number | string;
  bold?: boolean;
}) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn('text-right tabular-nums', bold && 'font-semibold')}>
        {typeof value === 'number' ? value.toLocaleString() : value || '—'}
      </dd>
    </>
  );
}
