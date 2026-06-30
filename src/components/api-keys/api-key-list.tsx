'use client';

import { ApiKeyDialog } from '@/components/api-keys/api-key-dialog';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { apiKeyApi } from '@/lib/api';
import type { APIKey } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2Icon,
  KeyRoundIcon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  Trash2Icon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

const providerTone: Record<string, string> = {
  openai: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  anthropic: 'bg-purple-500/10 text-purple-700 dark:text-purple-400',
  deepseek: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400',
};

export function ApiKeyList() {
  const t = useTranslations('ApiKey');
  const tCommon = useTranslations('Common');
  const qc = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<APIKey | null>(null);
  const [deleting, setDeleting] = useState<APIKey | null>(null);

  const list = useQuery({
    queryKey: ['api-keys'],
    queryFn: () => apiKeyApi.list(),
  });
  const stats = useQuery({
    queryKey: ['api-keys-stats'],
    queryFn: () => apiKeyApi.getStats(),
  });

  const toggle = useMutation({
    mutationFn: ({ id, next }: { id: number; next: 'enabled' | 'disabled' }) =>
      apiKeyApi.updateStatus(id, next),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['api-keys'] });
      qc.invalidateQueries({ queryKey: ['api-keys-stats'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const del = useMutation({
    mutationFn: (id: number) => apiKeyApi.delete(id),
    onSuccess: () => {
      toast.success(tCommon('success'));
      qc.invalidateQueries({ queryKey: ['api-keys'] });
      qc.invalidateQueries({ queryKey: ['api-keys-stats'] });
      setDeleting(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const items = list.data?.data ?? [];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.isLoading
          ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-lg" />)
          : (
              <>
                <StatCard icon={<KeyRoundIcon className="size-4" />} title={t('stats_total')} value={stats.data?.total_count ?? 0} />
                <StatCard icon={<CheckCircle2Icon className="size-4 text-emerald-500" />} title={t('stats_enabled')} value={stats.data?.enabled_count ?? 0} tone="emerald" />
                <StatCard title={t('stats_requests')} value={stats.data?.total_requests ?? 0} />
                <StatCard title={t('stats_errors')} value={stats.data?.total_errors ?? 0} tone="red" />
              </>
            )}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle>{t('title')}</CardTitle>
            <CardDescription>{t('subtitle')}</CardDescription>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="outline"
              onClick={() => list.refetch()}
              disabled={list.isFetching}
            >
              <RefreshCwIcon className="size-4" />
              {tCommon('refresh')}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <PlusIcon className="size-4" />
              {t('addNew')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {list.isLoading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 rounded-md" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              {t('empty')}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('name')}</TableHead>
                    <TableHead>{t('provider')}</TableHead>
                    <TableHead>{t('model')}</TableHead>
                    <TableHead className="text-right">{t('priority')}</TableHead>
                    <TableHead>{t('status')}</TableHead>
                    <TableHead className="text-right">{t('requestCount')}</TableHead>
                    <TableHead className="text-right">{t('actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((k) => (
                    <TableRow key={k.id}>
                      <TableCell className="font-medium">{k.name}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant="secondary"
                          className={providerTone[k.provider] || ''}
                        >
                          {k.provider}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{k.model}</TableCell>
                      <TableCell className="whitespace-nowrap text-right">{k.priority}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={k.status === 'enabled'}
                            disabled={k.status === 'unavailable' || toggle.isPending}
                            onCheckedChange={(c) =>
                              toggle.mutate({
                                id: k.id,
                                next: c ? 'enabled' : 'disabled',
                              })
                            }
                          />
                          {k.status === 'unavailable' && (
                            <Badge variant="destructive">{t('unavailable')}</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right tabular-nums">
                        {k.request_count}
                      </TableCell>
                      <TableCell className="w-20 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() => {
                              setEditing(k);
                              setDialogOpen(true);
                            }}
                          >
                            <PencilIcon className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-destructive hover:text-destructive"
                            onClick={() => setDeleting(k)}
                          >
                            <Trash2Icon className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <ApiKeyDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirmDelete')}</AlertDialogTitle>
            <AlertDialogDescription>{deleting?.name}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={del.isPending}>
              {tCommon('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleting && del.mutate(deleting.id)}
              disabled={del.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {tCommon('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({
  icon,
  title,
  value,
  tone,
}: {
  icon?: React.ReactNode;
  title: string;
  value: number;
  tone?: 'emerald' | 'red';
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {icon}
          <span>{title}</span>
        </div>
        <div
          className={cn(
            'mt-2 text-2xl font-semibold tabular-nums',
            tone === 'emerald'
              ? 'text-emerald-600 dark:text-emerald-400'
              : tone === 'red'
                ? 'text-red-600 dark:text-red-400'
                : '',
          )}
        >
          {value}
        </div>
      </CardContent>
    </Card>
  );
}
