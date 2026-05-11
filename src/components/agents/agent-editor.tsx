'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { agentApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FileCodeIcon,
  HistoryIcon,
  Loader2Icon,
  RotateCcwIcon,
  SearchIcon,
} from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

export function AgentEditor() {
  const t = useTranslations('Agent');
  const tCommon = useTranslations('Common');
  const qc = useQueryClient();

  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<string>('');
  const [originalContent, setOriginalContent] = useState<string>('');

  const listQ = useQuery({
    queryKey: ['agents'],
    queryFn: () => agentApi.list(),
  });
  const agents = listQ.data?.agents ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return agents;
    return agents.filter(
      (a) =>
        a.file_name.toLowerCase().includes(q) ||
        (a.display_name || '').toLowerCase().includes(q)
    );
  }, [agents, query]);

  // Auto-select first agent
  useEffect(() => {
    if (!selected && filtered.length > 0) setSelected(filtered[0].file_name);
  }, [filtered, selected]);

  const detailQ = useQuery({
    queryKey: ['agent', selected],
    queryFn: () => agentApi.get(selected!),
    enabled: !!selected,
  });

  useEffect(() => {
    if (detailQ.data) {
      setDraft(detailQ.data.content);
      setOriginalContent(detailQ.data.content);
    }
  }, [detailQ.data]);

  const save = useMutation({
    mutationFn: () => agentApi.save(selected!, draft),
    onSuccess: () => {
      toast.success(tCommon('success'));
      setOriginalContent(draft);
      qc.invalidateQueries({ queryKey: ['agents'] });
      qc.invalidateQueries({ queryKey: ['agent', selected] });
      qc.invalidateQueries({ queryKey: ['agent-versions', selected] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const dirty = draft !== originalContent;

  return (
    <div className="grid min-h-[60vh] gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:h-[calc(100vh-10rem)]">
      {/* Sidebar */}
      <Card className="flex min-h-0 flex-col p-0 lg:max-h-full">
        <div className="border-b p-2">
          <div className="relative">
            <SearchIcon className="absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tCommon('search')}
              className="h-8 pl-7"
            />
          </div>
        </div>
        <ScrollArea className="flex-1">
          {listQ.isLoading && (
            <div className="space-y-1 p-2">
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-8" />)}
            </div>
          )}
          {!listQ.isLoading && filtered.length === 0 && (
            <div className="px-3 py-6 text-xs text-muted-foreground">
              {t('empty')}
            </div>
          )}
          <ul className="space-y-0.5 p-2">
            {filtered.map((a) => {
              const active = a.file_name === selected;
              return (
                <li key={a.file_name}>
                  <button
                    type="button"
                    onClick={() => setSelected(a.file_name)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                      active
                        ? 'bg-accent text-foreground'
                        : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                    )}
                  >
                    <FileCodeIcon className="size-3.5 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">
                      {a.display_name || a.file_name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </ScrollArea>
      </Card>

      {/* Editor */}
      <div className="flex min-h-0 flex-col">
        {!selected ? (
          <Card className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
            <CardContent className="py-10">{t('selectPrompt')}</CardContent>
          </Card>
        ) : (
          <Card className="flex flex-1 flex-col p-0">
            <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 border-b pb-3">
              <div className="min-w-0 flex-1">
                <CardTitle className="truncate font-mono text-base">
                  {selected}
                </CardTitle>
                {detailQ.data?.description && (
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {detailQ.data.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <AgentVersionsSheet fileName={selected} onRestored={() => {
                  qc.invalidateQueries({ queryKey: ['agent', selected] });
                }} />
                <Button
                  size="sm"
                  onClick={() => save.mutate()}
                  disabled={!dirty || save.isPending}
                >
                  {save.isPending && (
                    <Loader2Icon className="size-3.5 animate-spin" />
                  )}
                  {tCommon('save')}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              {detailQ.isLoading ? (
                <div className="space-y-2 p-4">
                  {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-4" />)}
                </div>
              ) : (
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  spellCheck={false}
                  className="h-full min-h-[50vh] w-full resize-none border-0 bg-background p-4 font-mono text-sm leading-relaxed focus-visible:outline-none"
                />
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function AgentVersionsSheet({
  fileName,
  onRestored,
}: {
  fileName: string;
  onRestored: () => void;
}) {
  const t = useTranslations('Agent');
  const tCommon = useTranslations('Common');
  const f = useFormatter();
  const [open, setOpen] = useState(false);

  const q = useQuery({
    queryKey: ['agent-versions', fileName],
    queryFn: () => agentApi.versions(fileName),
    enabled: open,
  });

  const restore = useMutation({
    mutationFn: (version: number) => agentApi.restoreVersion(fileName, version),
    onSuccess: () => {
      toast.success(tCommon('success'));
      onRestored();
      setOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const versions = [...(q.data?.versions ?? [])].sort(
    (a, b) => b.version - a.version
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <HistoryIcon className="size-3.5" />
          {t('versions')}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t('versionsTitle')}</SheetTitle>
          <SheetDescription className="font-mono">{fileName}</SheetDescription>
        </SheetHeader>
        <div className="mt-4 flex-1 overflow-y-auto px-4 pb-6">
          {q.isLoading && (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 rounded" />)}
            </div>
          )}
          {!q.isLoading && versions.length === 0 && (
            <div className="py-10 text-center text-sm text-muted-foreground">
              {t('noVersions')}
            </div>
          )}
          <ul className="space-y-2">
            {versions.map((v) => (
              <li key={v.id} className="rounded-md border p-3 text-sm">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-semibold">v{v.version}</span>
                  <time className="text-xs text-muted-foreground">
                    {f.dateTime(new Date(v.saved_at), {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </time>
                </div>
                <div className="mb-2 text-xs text-muted-foreground">
                  {t('source')}: {v.source}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1.5 text-xs"
                  onClick={() => restore.mutate(v.version)}
                  disabled={restore.isPending}
                >
                  <RotateCcwIcon className="size-3" />
                  {t('restore')}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
