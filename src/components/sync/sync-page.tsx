'use client';

import { Container } from '@/components/layout/container';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { documentApi, repositoryApi, syncApi } from '@/lib/api';
import type {
  Repository,
  SyncDocumentListItem,
  SyncRepositoryListItem,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  DownloadCloudIcon,
  HistoryIcon,
  Loader2Icon,
  PlayIcon,
  PlusIcon,
  Trash2Icon,
  UploadCloudIcon,
} from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

type Mode = 'push' | 'pull';

export function SyncPage() {
  const t = useTranslations('Sync');
  const tCommon = useTranslations('Common');
  const f = useFormatter();
  const qc = useQueryClient();

  const [mode, setMode] = useState<Mode>('push');
  const [target, setTarget] = useState('');
  const [newTargetUrl, setNewTargetUrl] = useState('');
  const [repoId, setRepoId] = useState<number | undefined>(undefined);
  const [clearFlag, setClearFlag] = useState(false);
  const [selectedDocIds, setSelectedDocIds] = useState<Set<number>>(new Set());
  const [syncId, setSyncId] = useState<string | null>(null);
  const [deletingTarget, setDeletingTarget] = useState<{ id: number; url: string } | null>(null);

  /* ── target servers ── */
  const targetsQ = useQuery({
    queryKey: ['sync-targets'],
    queryFn: () => syncApi.targetList(),
  });
  const targets = targetsQ.data?.data ?? [];

  const saveTarget = useMutation({
    mutationFn: (url: string) => syncApi.targetSave(url),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['sync-targets'] });
      setTarget(res.data.url);
      setNewTargetUrl('');
      toast.success(tCommon('success'));
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const delTarget = useMutation({
    mutationFn: (id: number) => syncApi.targetDelete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sync-targets'] });
      setDeletingTarget(null);
      toast.success(tCommon('success'));
    },
    onError: (e: Error) => toast.error(e.message),
  });

  /* ── repositories (local or remote) ── */
  const localReposQ = useQuery({
    queryKey: ['repositories'],
    queryFn: () => repositoryApi.list(),
    enabled: mode === 'push',
  });
  const remoteReposQ = useQuery({
    queryKey: ['sync-remote-repos', target],
    queryFn: () => syncApi.remoteRepositoryList(target),
    enabled: mode === 'pull' && !!target,
  });
  const repoOptions: Array<{ id: number; label: string }> = useMemo(() => {
    if (mode === 'push') {
      return (localReposQ.data ?? []).map((r: Repository) => ({
        id: r.id,
        label: r.name || r.url,
      }));
    }
    return (remoteReposQ.data?.data ?? []).map((r: SyncRepositoryListItem) => ({
      id: r.repository_id,
      label: r.name || r.url,
    }));
  }, [mode, localReposQ.data, remoteReposQ.data]);

  /* ── documents ── */
  const localDocsQ = useQuery({
    queryKey: ['documents', repoId],
    queryFn: () => documentApi.getByRepository(repoId!),
    enabled: mode === 'push' && !!repoId,
  });
  const remoteDocsQ = useQuery({
    queryKey: ['sync-remote-docs', target, repoId],
    queryFn: () => syncApi.remoteDocumentList(target, repoId!),
    enabled: mode === 'pull' && !!target && !!repoId,
  });
  const docs: Array<{ id: number; title: string }> = useMemo(() => {
    if (mode === 'push') {
      return (localDocsQ.data ?? [])
        .filter((d) => d.is_latest)
        .map((d) => ({ id: d.id, title: d.title || d.filename || `Doc #${d.id}` }));
    }
    return (remoteDocsQ.data?.data ?? []).map((d: SyncDocumentListItem) => ({
      id: d.document_id,
      title: d.title || `Doc #${d.document_id}`,
    }));
  }, [mode, localDocsQ.data, remoteDocsQ.data]);

  // Reset selection when repo / mode changes
  useEffect(() => {
    setSelectedDocIds(new Set());
  }, [repoId, mode]);

  /* ── start ── */
  const startMut = useMutation({
    mutationFn: async () => {
      if (!target || !repoId) throw new Error(t('missingFields'));
      const ids = selectedDocIds.size > 0 ? Array.from(selectedDocIds) : undefined;
      return mode === 'push'
        ? syncApi.start(target, repoId, ids, clearFlag)
        : syncApi.pull(target, repoId, ids, clearFlag);
    },
    onSuccess: (res) => {
      setSyncId(res.data.sync_id);
      toast.success(tCommon('success'));
    },
    onError: (e: Error) => toast.error(e.message),
  });

  /* ── poll status ── */
  const statusQ = useQuery({
    queryKey: ['sync-status', syncId],
    queryFn: () => syncApi.status(syncId!),
    enabled: !!syncId,
    refetchInterval: (q) => {
      const status = q.state.data?.data?.status;
      if (!status) return 2000;
      if (['running', 'pending', 'queued'].includes(status)) return 2000;
      return false;
    },
  });
  const status = statusQ.data?.data;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    startMut.mutate();
  };

  const saveNewTarget = () => {
    if (!newTargetUrl.trim()) return;
    saveTarget.mutate(newTargetUrl.trim().replace(/\/$/, ''));
  };

  const toggleDoc = (id: number, checked: boolean) => {
    setSelectedDocIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const toggleAllDocs = (checked: boolean) => {
    setSelectedDocIds(checked ? new Set(docs.map((d) => d.id)) : new Set());
  };

  const progress =
    status && status.total_tasks > 0
      ? Math.round(
          ((status.completed_tasks + status.failed_tasks) * 100) /
            status.total_tasks
        )
      : 0;

  return (
    <Container className="py-8 sm:py-10 space-y-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {mode === 'push' ? (
            <UploadCloudIcon className="size-5 text-primary" />
          ) : (
            <DownloadCloudIcon className="size-5 text-primary" />
          )}
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t('title')}
          </h1>
        </div>
        <HistorySheet />
      </div>

      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
              <TabsList>
                <TabsTrigger value="push">
                  <UploadCloudIcon className="mr-1.5 size-3.5" />
                  {t('push')}
                </TabsTrigger>
                <TabsTrigger value="pull">
                  <DownloadCloudIcon className="mr-1.5 size-3.5" />
                  {t('pull')}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <CardDescription className="mt-2">
              {mode === 'push' ? t('pushDesc') : t('pullDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Target */}
            <div className="space-y-2">
              <Label>{t('targetServer')}</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger>
                  <SelectValue placeholder={t('selectTarget')} />
                </SelectTrigger>
                <SelectContent>
                  {targets.length === 0 ? (
                    <div className="px-2 py-3 text-xs text-muted-foreground">
                      {t('noTargets')}
                    </div>
                  ) : (
                    targets.map((t2) => (
                      <SelectItem key={t2.id} value={t2.url}>
                        {t2.url}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Input
                  value={newTargetUrl}
                  onChange={(e) => setNewTargetUrl(e.target.value)}
                  placeholder={t('newTargetPlaceholder')}
                  className="h-8"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={saveNewTarget}
                  disabled={saveTarget.isPending || !newTargetUrl.trim()}
                >
                  <PlusIcon className="size-4" />
                  {tCommon('add')}
                </Button>
              </div>
              {target && (
                <div className="flex items-center gap-2 rounded-md border bg-muted/30 px-3 py-1.5 text-xs">
                  <span className="flex-1 truncate font-mono">{target}</span>
                  {targets.find((x) => x.url === target) && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-6 text-destructive"
                      onClick={() => {
                        const hit = targets.find((x) => x.url === target);
                        if (hit) setDeletingTarget({ id: hit.id, url: hit.url });
                      }}
                    >
                      <Trash2Icon className="size-3" />
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Repo */}
            <div className="space-y-2">
              <Label>
                {mode === 'push' ? t('localRepo') : t('remoteRepo')}
              </Label>
              <Select
                value={repoId ? String(repoId) : ''}
                onValueChange={(v) => setRepoId(Number(v))}
                disabled={mode === 'pull' && !target}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('selectRepo')} />
                </SelectTrigger>
                <SelectContent>
                  {repoOptions.length === 0 ? (
                    <div className="px-2 py-3 text-xs text-muted-foreground">
                      {t('noRepos')}
                    </div>
                  ) : (
                    repoOptions.map((r) => (
                      <SelectItem key={r.id} value={String(r.id)}>
                        {r.label}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Documents */}
            {repoId && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>{t('documents')}</Label>
                  <span className="text-xs text-muted-foreground">
                    {selectedDocIds.size === 0
                      ? t('allDocs')
                      : t('selectedNDocs', { n: selectedDocIds.size })}
                  </span>
                </div>
                {(mode === 'push' ? localDocsQ.isLoading : remoteDocsQ.isLoading) ? (
                  <div className="space-y-1">
                    {[0, 1, 2].map((i) => <Skeleton key={i} className="h-8" />)}
                  </div>
                ) : docs.length === 0 ? (
                  <div className="rounded-md border bg-muted/30 px-3 py-4 text-center text-xs text-muted-foreground">
                    {t('noDocs')}
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-1.5 text-xs">
                      <Checkbox
                        checked={
                          selectedDocIds.size > 0 &&
                          selectedDocIds.size === docs.length
                        }
                        onCheckedChange={(c) => toggleAllDocs(!!c)}
                      />
                      <span className="text-muted-foreground">
                        {t('selectAll')}
                      </span>
                    </div>
                    <ScrollArea className="max-h-64">
                      <ul className="divide-y">
                        {docs.map((d) => (
                          <li key={d.id} className="flex items-center gap-2 px-3 py-1.5">
                            <Checkbox
                              checked={selectedDocIds.has(d.id)}
                              onCheckedChange={(c) => toggleDoc(d.id, !!c)}
                            />
                            <span className="flex-1 truncate text-sm">{d.title}</span>
                          </li>
                        ))}
                      </ul>
                    </ScrollArea>
                  </div>
                )}
              </div>
            )}

            {/* Clear flag */}
            <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2">
              <Checkbox
                id="clear-flag"
                checked={clearFlag}
                onCheckedChange={(c) => setClearFlag(!!c)}
              />
              <Label htmlFor="clear-flag" className="text-sm text-amber-700 dark:text-amber-400">
                {mode === 'push' ? t('clearTarget') : t('clearLocal')}
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* Right: start + status */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('startTitle')}</CardTitle>
              <CardDescription>{t('startDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                type="submit"
                className="w-full gap-1.5"
                disabled={!target || !repoId || startMut.isPending}
              >
                {startMut.isPending ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : (
                  <PlayIcon className="size-4" />
                )}
                {t('startButton')}
              </Button>
            </CardContent>
          </Card>

          {syncId && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('progressTitle')}</CardTitle>
                <CardDescription className="font-mono text-xs">
                  {syncId}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Progress value={progress} />
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div>
                    <div className="text-muted-foreground">{t('total')}</div>
                    <div className="text-base font-semibold tabular-nums">
                      {status?.total_tasks ?? 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">{t('completed')}</div>
                    <div className="text-base font-semibold tabular-nums text-emerald-600">
                      {status?.completed_tasks ?? 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">{t('failed')}</div>
                    <div className="text-base font-semibold tabular-nums text-destructive">
                      {status?.failed_tasks ?? 0}
                    </div>
                  </div>
                </div>
                {status?.status && (
                  <div className="flex items-center justify-between gap-2 rounded-md border bg-muted/30 px-3 py-1.5 text-xs">
                    <span className="text-muted-foreground">{t('status')}</span>
                    <Badge
                      variant="outline"
                      className={cn(
                        status.status === 'running' &&
                          'bg-blue-500/10 text-blue-700 dark:text-blue-400',
                        status.status === 'completed' &&
                          'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
                        status.status === 'failed' &&
                          'bg-destructive/10 text-destructive'
                      )}
                    >
                      {status.status}
                    </Badge>
                  </div>
                )}
                {status?.current_task && (
                  <div className="truncate rounded-md border bg-muted/30 px-3 py-1.5 text-xs">
                    <span className="text-muted-foreground">
                      {t('current')}:
                    </span>{' '}
                    {status.current_task}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </form>

      {/* Delete target confirmation */}
      <AlertDialog
        open={!!deletingTarget}
        onOpenChange={(o) => !o && setDeletingTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirmDeleteTarget')}</AlertDialogTitle>
            <AlertDialogDescription className="font-mono break-all">
              {deletingTarget?.url}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                deletingTarget && delTarget.mutate(deletingTarget.id)
              }
            >
              {tCommon('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Container>
  );
}

function HistorySheet() {
  const t = useTranslations('Sync');
  const f = useFormatter();
  const [open, setOpen] = useState(false);

  const q = useQuery({
    queryKey: ['sync-events'],
    queryFn: () => syncApi.eventList({ limit: 50 }),
    enabled: open,
  });

  const events = q.data?.data ?? [];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <HistoryIcon className="size-4" />
          {t('history')}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{t('historyTitle')}</SheetTitle>
          <SheetDescription>{t('historyDesc')}</SheetDescription>
        </SheetHeader>
        <div className="mt-4 flex-1 overflow-y-auto px-4 pb-6">
          {q.isLoading && (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 rounded" />)}
            </div>
          )}
          {!q.isLoading && events.length === 0 && (
            <div className="py-10 text-center text-sm text-muted-foreground">
              {t('noHistory')}
            </div>
          )}
          <ul className="space-y-2">
            {events.map((ev) => (
              <li
                key={ev.id}
                className={cn(
                  'rounded-md border p-3 text-sm',
                  ev.success
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-destructive/30 bg-destructive/5'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="gap-1 font-mono text-xs">
                    {ev.event_type}
                  </Badge>
                  <time className="text-xs text-muted-foreground">
                    {f.dateTime(new Date(ev.created_at), {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </time>
                </div>
                <div className="mt-1 truncate text-xs text-muted-foreground">
                  {ev.repository_name || `#${ev.repository_id}`} ·{' '}
                  {ev.target_server}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
