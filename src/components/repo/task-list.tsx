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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { taskApi } from '@/lib/api';
import type { Task, TaskStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2Icon,
  CircleDotIcon,
  CircleXIcon,
  ClockIcon,
  ListTodoIcon,
  Loader2Icon,
  MoreVerticalIcon,
  PauseCircleIcon,
  PlayIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  Trash2Icon,
} from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

const statusIcon: Record<TaskStatus, React.ReactNode> = {
  pending: <CircleDotIcon className="size-4 text-muted-foreground" />,
  queued: <ClockIcon className="size-4 text-amber-500" />,
  running: <Loader2Icon className="size-4 animate-spin text-sky-500" />,
  succeeded: <CheckCircle2Icon className="size-4 text-emerald-500" />,
  completed: <CheckCircle2Icon className="size-4 text-emerald-500" />,
  failed: <CircleXIcon className="size-4 text-destructive" />,
  canceled: <CircleXIcon className="size-4 text-muted-foreground" />,
  paused: <PauseCircleIcon className="size-4 text-violet-500" />,
};

const statusTone: Record<TaskStatus, string> = {
  pending: 'border',
  queued: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  running: 'bg-sky-500/10 text-sky-700 dark:text-sky-400 animate-pulse',
  succeeded: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  completed: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  failed: 'bg-destructive/10 text-destructive',
  canceled: 'bg-muted text-muted-foreground line-through decoration-muted-foreground/40',
  paused: 'bg-violet-500/10 text-violet-700 dark:text-violet-400',
};

export function TaskList({ repoId, tasks, loading }: {
  repoId: number;
  tasks: Task[] | undefined;
  loading: boolean;
}) {
  const t = useTranslations('Task');
  const tRepo = useTranslations('Repo');
  const tCommon = useTranslations('Common');
  const f = useFormatter();
  const qc = useQueryClient();
  const [deleting, setDeleting] = useState<Task | null>(null);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['tasks', repoId] });
    qc.invalidateQueries({ queryKey: ['task-stats', repoId] });
    qc.invalidateQueries({ queryKey: ['repository', repoId] });
  };

  const run = useMutation({
    mutationFn: (id: number) => taskApi.run(id),
    onSuccess: invalidate,
    onError: (err: Error) => toast.error(err.message),
  });
  const retry = useMutation({
    mutationFn: (id: number) => taskApi.retry(id),
    onSuccess: invalidate,
    onError: (err: Error) => toast.error(err.message),
  });
  const cancel = useMutation({
    mutationFn: (id: number) => taskApi.cancel(id),
    onSuccess: invalidate,
    onError: (err: Error) => toast.error(err.message),
  });
  const reset = useMutation({
    mutationFn: (id: number) => taskApi.reset(id),
    onSuccess: invalidate,
    onError: (err: Error) => toast.error(err.message),
  });
  const regen = useMutation({
    mutationFn: (id: number) => taskApi.regen(id),
    onSuccess: invalidate,
    onError: (err: Error) => toast.error(err.message),
  });
  const del = useMutation({
    mutationFn: (id: number) => taskApi.delete(id),
    onSuccess: () => {
      setDeleting(null);
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {tRepo('tasks')}
          {tasks && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({tasks.length})
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 rounded-md" />)}
          </div>
        )}
        {!loading && (!tasks || tasks.length === 0) && (
          <EmptyState
            compact
            icon={ListTodoIcon}
            title={tRepo('noTasks')}
            description={tRepo('noTasksHint')}
          />
        )}
        {!loading && tasks && tasks.length > 0 && (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('columnTitle')}</TableHead>
                  <TableHead>{t('columnWriter')}</TableHead>
                  <TableHead>{t('columnStatus')}</TableHead>
                  <TableHead>{t('startedAt')}</TableHead>
                  <TableHead className="text-right">{t('columnActions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...tasks]
                  .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
                  .map((task) => (
                    <TableRow key={task.id}>
                      <TableCell className="max-w-[260px]">
                        <div className="truncate font-medium">
                          {task.title || task.task_type || `#${task.id}`}
                        </div>
                        {task.error_msg && (
                          <div className="mt-0.5 truncate text-xs text-destructive">
                            {task.error_msg}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-xs text-muted-foreground">
                          {task.writer_name || '—'}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={cn('gap-1 font-normal', statusTone[task.status])}
                        >
                          {statusIcon[task.status]}
                          {t(`status_${task.status}` as 'status_pending')}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {task.started_at
                          ? f.dateTime(new Date(task.started_at), {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'}
                      </TableCell>
                      <TableCell className="w-12 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-8">
                              <MoreVerticalIcon className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => run.mutate(task.id)}>
                              <PlayIcon className="mr-2 size-4" />
                              {t('run')}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => retry.mutate(task.id)}>
                              <RefreshCwIcon className="mr-2 size-4" />
                              {t('retry')}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => regen.mutate(task.id)}>
                              <RotateCcwIcon className="mr-2 size-4" />
                              {t('regen')}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => cancel.mutate(task.id)}>
                              <PauseCircleIcon className="mr-2 size-4" />
                              {t('cancel')}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => reset.mutate(task.id)}>
                              <RotateCcwIcon className="mr-2 size-4" />
                              {t('reset')}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => setDeleting(task)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2Icon className="mr-2 size-4" />
                              {t('delete')}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirmDelete')}</AlertDialogTitle>
            <AlertDialogDescription>{deleting?.title}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleting && del.mutate(deleting.id)}
              disabled={del.isPending}
            >
              {tCommon('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
