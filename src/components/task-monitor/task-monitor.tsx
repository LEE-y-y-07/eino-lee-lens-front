'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2Icon,
  CircleDotIcon,
  CircleXIcon,
  ClockIcon,
  Loader2Icon,
  PauseCircleIcon,
  RefreshCwIcon,
  XIcon,
} from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { toast } from 'sonner';

const statusIcon: Record<TaskStatus, React.ReactNode> = {
  pending: <CircleDotIcon className="size-3.5 text-muted-foreground" />,
  queued: <ClockIcon className="size-3.5 text-amber-500" />,
  running: <Loader2Icon className="size-3.5 animate-spin text-blue-500" />,
  succeeded: <CheckCircle2Icon className="size-3.5 text-emerald-500" />,
  completed: <CheckCircle2Icon className="size-3.5 text-emerald-500" />,
  failed: <CircleXIcon className="size-3.5 text-destructive" />,
  canceled: <PauseCircleIcon className="size-3.5 text-muted-foreground" />,
};

const statusTone: Record<TaskStatus, string> = {
  pending: '',
  queued: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  running: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  succeeded: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  completed: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  failed: 'bg-destructive/10 text-destructive',
  canceled: 'bg-muted text-muted-foreground',
};

export function TaskMonitor() {
  const t = useTranslations('TaskMonitor');
  const tTask = useTranslations('Task');
  const tCommon = useTranslations('Common');
  const f = useFormatter();
  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ['task-monitor'],
    queryFn: () => taskApi.monitor(),
    // 有活跃/排队任务时 3s 快轮询；空闲时降到 15s，既不空打接口又能及时发现新任务
    refetchInterval: (query) => {
      const d = query.state.data;
      const pending =
        (d?.active_tasks?.length ?? 0) +
        (d?.queue_status?.queue_length ?? 0) +
        (d?.queue_status?.priority_length ?? 0);
      return pending > 0 ? 3000 : 15000;
    },
  });

  const cancel = useMutation({
    mutationFn: (id: number) => taskApi.cancel(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['task-monitor'] }),
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {q.isLoading
          ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-lg" />)
          : (
              <>
                <Stat title={t('queueLength')} value={q.data?.queue_status.queue_length ?? 0} />
                <Stat title={t('activeWorkers')} value={q.data?.queue_status.active_workers ?? 0} tone="emerald" />
                <Stat title={t('priorityQueue')} value={q.data?.queue_status.priority_length ?? 0} />
                <Stat title={t('activeRepos')} value={q.data?.queue_status.active_repos ?? 0} />
              </>
            )}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
          <CardTitle className="text-base">{t('activeTasks')}</CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={() => q.refetch()}
            disabled={q.isFetching}
          >
            <RefreshCwIcon className="size-4" />
            {tCommon('refresh')}
          </Button>
        </CardHeader>
        <CardContent>
          <TaskTable
            tasks={q.data?.active_tasks ?? []}
            loading={q.isLoading}
            emptyLabel={t('noActive')}
            canCancel
            onCancel={(id) => cancel.mutate(id)}
            statusT={tTask}
            commonT={tCommon}
            formatter={f}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('recentTasks')}</CardTitle>
        </CardHeader>
        <CardContent>
          <TaskTable
            tasks={q.data?.recent_tasks ?? []}
            loading={q.isLoading}
            emptyLabel={t('noRecent')}
            statusT={tTask}
            commonT={tCommon}
            formatter={f}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function TaskTable({
  tasks,
  loading,
  emptyLabel,
  canCancel,
  onCancel,
  statusT,
  formatter,
}: {
  tasks: Task[];
  loading: boolean;
  emptyLabel: string;
  canCancel?: boolean;
  onCancel?: (id: number) => void;
  statusT: ReturnType<typeof useTranslations>;
  commonT: ReturnType<typeof useTranslations>;
  formatter: ReturnType<typeof useFormatter>;
}) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 rounded" />)}
      </div>
    );
  }
  if (tasks.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        {emptyLabel}
      </div>
    );
  }
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">#ID</TableHead>
            <TableHead>Repo</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Started</TableHead>
            {canCancel && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell className="font-mono text-xs">{task.id}</TableCell>
              <TableCell>{task.repository_id}</TableCell>
              <TableCell className="max-w-[280px] truncate">
                {task.title || task.task_type || '—'}
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={cn('gap-1 font-normal', statusTone[task.status])}
                >
                  {statusIcon[task.status]}
                  {statusT(`status_${task.status}`)}
                </Badge>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {task.started_at
                  ? formatter.dateTime(new Date(task.started_at), {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '—'}
              </TableCell>
              {canCancel && (
                <TableCell className="text-right">
                  {(task.status === 'running' || task.status === 'queued') && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      onClick={() => onCancel?.(task.id)}
                    >
                      <XIcon className="size-3.5" />
                    </Button>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Stat({
  title,
  value,
  tone,
}: {
  title: string;
  value: number;
  tone?: 'emerald';
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="text-xs text-muted-foreground">{title}</div>
        <div
          className={cn(
            'mt-2 text-2xl font-semibold tabular-nums',
            tone === 'emerald' && 'text-emerald-600 dark:text-emerald-400'
          )}
        >
          {value}
        </div>
      </CardContent>
    </Card>
  );
}
