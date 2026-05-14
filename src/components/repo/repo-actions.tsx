'use client';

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
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Link, useRouter } from '@/i18n/navigation';
import { documentApi, repositoryApi, taskApi } from '@/lib/api';
import type { Repository } from '@/lib/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckIcon,
  CloudDownloadIcon,
  DatabaseIcon,
  DownloadIcon,
  FilePlus2Icon,
  FileTextIcon,
  FolderOpenIcon,
  GitCompareIcon,
  InboxIcon,
  MessageSquareIcon,
  MoreVerticalIcon,
  NetworkIcon,
  PauseIcon,
  PlayIcon,
  TrendingUpIcon,
  Trash2Icon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

type ConfirmKey = 'delete' | 'purge' | 'clone' | 'upgrade-to-deep' | null;

export function RepoActions({ repo }: { repo: Repository }) {
  const t = useTranslations('Repo');
  const tCommon = useTranslations('Common');
  const qc = useQueryClient();
  const router = useRouter();
  const [confirm, setConfirm] = useState<ConfirmKey>(null);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['repository', repo.id] });
    qc.invalidateQueries({ queryKey: ['tasks', repo.id] });
    qc.invalidateQueries({ queryKey: ['task-stats', repo.id] });
  };

  const onErr = (err: Error) => toast.error(err.message);
  const onOk = () => {
    toast.success(tCommon('success'));
    invalidate();
  };

  const runAll = useMutation({
    mutationFn: () => repositoryApi.runAll(repo.id),
    onSuccess: onOk,
    onError: onErr,
  });
  // 任务统计：用于决定显示"暂停所有"还是"恢复所有"按钮 + 计数
  const stats = useQuery({
    queryKey: ['task-stats', repo.id],
    queryFn: () => taskApi.getStats(repo.id),
    refetchInterval: 5000,
  });
  const pausedCount = stats.data?.paused ?? 0;
  const activeCount =
    (stats.data?.pending ?? 0) +
    (stats.data?.queued ?? 0) +
    (stats.data?.running ?? 0);
  const pauseAll = useMutation({
    mutationFn: () => taskApi.pauseAll(repo.id),
    onSuccess: onOk,
    onError: onErr,
  });
  const resumeAll = useMutation({
    mutationFn: () => taskApi.resumeAll(repo.id),
    onSuccess: onOk,
    onError: onErr,
  });
  const analyzeDir = useMutation({
    mutationFn: () => repositoryApi.analyzeDirectory(repo.id),
    onSuccess: onOk,
    onError: onErr,
  });
  const analyzeDb = useMutation({
    mutationFn: () => repositoryApi.analyzeDatabaseModel(repo.id),
    onSuccess: onOk,
    onError: onErr,
  });
  const analyzeApi = useMutation({
    mutationFn: () => repositoryApi.analyzeAPI(repo.id),
    onSuccess: onOk,
    onError: onErr,
  });
  const incremental = useMutation({
    mutationFn: () => repositoryApi.incrementalAnalysis(repo.id),
    onSuccess: onOk,
    onError: onErr,
  });
  const setReady = useMutation({
    mutationFn: () => repositoryApi.setReady(repo.id),
    onSuccess: onOk,
    onError: onErr,
  });
  const clone = useMutation({
    mutationFn: () => repositoryApi.clone(repo.id),
    onSuccess: () => {
      toast.success(tCommon('success'));
      qc.invalidateQueries({ queryKey: ['repository', repo.id] });
      setConfirm(null);
    },
    onError: onErr,
  });
  const purge = useMutation({
    mutationFn: () => repositoryApi.purgeLocal(repo.id),
    onSuccess: () => {
      toast.success(tCommon('success'));
      qc.invalidateQueries({ queryKey: ['repository', repo.id] });
      setConfirm(null);
    },
    onError: onErr,
  });
  const upgradeToDeep = useMutation({
    mutationFn: () => repositoryApi.upgradeToDeep(repo.id),
    onSuccess: () => {
      toast.success(tCommon('success'));
      qc.invalidateQueries({ queryKey: ['repository', repo.id] });
      qc.invalidateQueries({ queryKey: ['tasks', repo.id] });
      qc.invalidateQueries({ queryKey: ['task-stats', repo.id] });
      setConfirm(null);
    },
    onError: onErr,
  });
  const del = useMutation({
    mutationFn: () => repositoryApi.delete(repo.id),
    onSuccess: () => {
      toast.success(tCommon('success'));
      qc.invalidateQueries({ queryKey: ['repositories'] });
      setConfirm(null);
      router.push('/');
    },
    onError: onErr,
  });

  const confirmTextMap: Record<Exclude<ConfirmKey, null>, string> = {
    delete: t('confirmDelete'),
    purge: t('confirmPurge'),
    clone: t('confirmClone'),
    'upgrade-to-deep': t('confirmUpgradeToDeep'),
  };
  const confirmAction = () => {
    if (confirm === 'delete') del.mutate();
    else if (confirm === 'purge') purge.mutate();
    else if (confirm === 'clone') clone.mutate();
    else if (confirm === 'upgrade-to-deep') upgradeToDeep.mutate();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={() => runAll.mutate()} disabled={runAll.isPending} className="gap-1.5">
        <PlayIcon className="size-4" />
        {t('runAll')}
      </Button>

      {/*
        暂停 / 恢复 互斥按钮：
        - 有 paused 任务时显示"恢复 N"
        - 否则显示"暂停所有"（disabled 当没有可暂停的任务）
      */}
      {pausedCount > 0 ? (
        <Button
          variant="outline"
          onClick={() => resumeAll.mutate()}
          disabled={resumeAll.isPending}
          className="gap-1.5"
        >
          <PlayIcon className="size-4" />
          {t('resumeAll', { count: pausedCount })}
        </Button>
      ) : (
        <Button
          variant="outline"
          onClick={() => pauseAll.mutate()}
          disabled={pauseAll.isPending || activeCount === 0}
          className="gap-1.5"
        >
          <PauseIcon className="size-4" />
          {t('pauseAll')}
        </Button>
      )}

      <Button asChild variant="outline" className="gap-1.5">
        <Link href={`/repo/${repo.id}/index`}>
          <FileTextIcon className="size-4" />
          {t('viewDocs')}
        </Link>
      </Button>

      <Button asChild variant="outline" className="gap-1.5">
        <Link href={`/repo/${repo.id}/chat`}>
          <MessageSquareIcon className="size-4" />
          {tCommon('chat')}
        </Link>
      </Button>

      <Button
        variant="outline"
        onClick={() => analyzeDir.mutate()}
        disabled={analyzeDir.isPending}
        className="gap-1.5"
      >
        <FilePlus2Icon className="size-4" />
        {t('analyzeDirectory')}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon">
            <MoreVerticalIcon className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={() => analyzeDb.mutate()}>
            <DatabaseIcon className="mr-2 size-4" />
            {t('analyzeDatabase')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => analyzeApi.mutate()}>
            <NetworkIcon className="mr-2 size-4" />
            {t('analyzeAPI')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => incremental.mutate()}>
            <GitCompareIcon className="mr-2 size-4" />
            {t('incrementalAnalysis')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setReady.mutate()}>
            <CheckIcon className="mr-2 size-4" />
            {t('setReady')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={`/repo/${repo.id}/user-requests`}>
              <InboxIcon className="mr-2 size-4" />
              {t('userRequests')}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <a href={documentApi.exportZipUrl(repo.id)} download>
              <DownloadIcon className="mr-2 size-4" />
              {t('exportZip')}
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href={documentApi.exportPdfUrl(repo.id)} download>
              <DownloadIcon className="mr-2 size-4" />
              {t('exportPdf')}
            </a>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setConfirm('clone')}>
            <CloudDownloadIcon className="mr-2 size-4" />
            {t('clone')}
          </DropdownMenuItem>
          {repo.generation_mode === 'light' && (
            <DropdownMenuItem onClick={() => setConfirm('upgrade-to-deep')}>
              <TrendingUpIcon className="mr-2 size-4" />
              {t('upgradeToDeep')}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => setConfirm('purge')}>
            <FolderOpenIcon className="mr-2 size-4" />
            {t('purgeLocal')}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setConfirm('delete')}
            className="text-destructive focus:text-destructive"
          >
            <Trash2Icon className="mr-2 size-4" />
            {t('deleteRepo')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm ? confirmTextMap[confirm] : ''}
            </AlertDialogTitle>
            <AlertDialogDescription>{repo.name}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmAction}
              className={
                confirm === 'delete'
                  ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                  : undefined
              }
            >
              {tCommon('confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
