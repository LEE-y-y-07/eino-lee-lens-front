'use client';

import { Markdown } from '@/components/markdown/markdown';
import { Button } from '@/components/ui/button';
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group';
import { documentApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { EyeIcon, Loader2Icon, PencilIcon, SplitIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

type Mode = 'edit' | 'split' | 'preview';

export function DocEditor({
  docId,
  initialContent,
  onCancel,
  onSaved,
}: {
  docId: number;
  initialContent: string;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const t = useTranslations('Doc');
  const tCommon = useTranslations('Common');
  const qc = useQueryClient();
  const [mode, setMode] = useState<Mode>('split');
  const [content, setContent] = useState(initialContent);
  const dirty = content !== initialContent;

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  // 防止切页时误失
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const save = useMutation({
    mutationFn: () => documentApi.update(docId, content),
    onSuccess: () => {
      toast.success(tCommon('success'));
      qc.invalidateQueries({ queryKey: ['document', docId] });
      qc.invalidateQueries({ queryKey: ['document-versions', docId] });
      onSaved();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2">
        <ToggleGroup
          type="single"
          value={mode}
          onValueChange={(v) => v && setMode(v as Mode)}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem value="edit" aria-label={t('modeEdit')}>
            <PencilIcon className="size-3.5" />
            <span className="ml-1 hidden sm:inline">{t('modeEdit')}</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="split" aria-label={t('modeSplit')}>
            <SplitIcon className="size-3.5" />
            <span className="ml-1 hidden sm:inline">{t('modeSplit')}</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="preview" aria-label={t('modePreview')}>
            <EyeIcon className="size-3.5" />
            <span className="ml-1 hidden sm:inline">{t('modePreview')}</span>
          </ToggleGroupItem>
        </ToggleGroup>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={save.isPending}
          >
            {tCommon('cancel')}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => save.mutate()}
            disabled={save.isPending || !dirty}
          >
            {save.isPending && <Loader2Icon className="size-3.5 animate-spin" />}
            {tCommon('save')}
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'grid gap-3',
          mode === 'split' && 'lg:grid-cols-2 lg:h-[70vh]',
          mode === 'edit' && 'grid-cols-1',
          mode === 'preview' && 'grid-cols-1'
        )}
      >
        {mode !== 'preview' && (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            spellCheck={false}
            className={cn(
              'w-full rounded-md border bg-background p-4',
              'font-mono text-sm leading-relaxed',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              // split 模式在 lg 下与 preview 共享父容器固定高度，避免两边各自有 min-h
              // 导致内容差异时高度不齐、出现两套独立滚动条
              mode === 'split'
                ? 'min-h-[60vh] resize-y lg:min-h-0 lg:h-full lg:resize-none'
                : 'min-h-[60vh] resize-y'
            )}
          />
        )}
        {mode !== 'edit' && (
          <div
            className={cn(
              'overflow-auto rounded-md border bg-card p-4',
              mode === 'split'
                ? 'min-h-[60vh] lg:min-h-0 lg:h-full'
                : 'min-h-[60vh]'
            )}
          >
            <Markdown content={content} docId={docId} />
          </div>
        )}
      </div>
    </div>
  );
}
