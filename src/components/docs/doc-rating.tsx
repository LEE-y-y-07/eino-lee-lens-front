'use client';

import { documentApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { StarIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

export function DocRating({ docId }: { docId: number }) {
  const t = useTranslations('Doc');
  const qc = useQueryClient();
  const [hover, setHover] = useState<number | null>(null);

  const statsQ = useQuery({
    queryKey: ['document-rating', docId],
    queryFn: () => documentApi.getRatingStats(docId),
  });

  const submit = useMutation({
    mutationFn: (score: number) => documentApi.submitRating(docId, score),
    onSuccess: () => {
      toast.success(t('ratingSaved'));
      qc.invalidateQueries({ queryKey: ['document-rating', docId] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const current = Math.round(statsQ.data?.average_score ?? 0);
  const display = hover ?? current;

  return (
    <div className="flex items-center gap-3">
      <div
        className="flex items-center"
        onMouseLeave={() => setHover(null)}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => submit.mutate(n)}
            onMouseEnter={() => setHover(n)}
            disabled={submit.isPending}
            aria-label={`rate-${n}`}
            className={cn(
              'p-1 text-muted-foreground transition-colors',
              'hover:text-amber-500 focus:outline-none focus-visible:text-amber-500',
              submit.isPending && 'pointer-events-none opacity-70'
            )}
          >
            <StarIcon
              className={cn(
                'size-4 transition-colors',
                n <= display && 'fill-amber-400 text-amber-400'
              )}
            />
          </button>
        ))}
      </div>
      {statsQ.data && (
        <span className="text-xs text-muted-foreground tabular-nums">
          {statsQ.data.average_score.toFixed(1)} · {statsQ.data.rating_count}
        </span>
      )}
    </div>
  );
}
