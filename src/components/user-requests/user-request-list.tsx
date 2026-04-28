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
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Link } from '@/i18n/navigation';
import { userRequestApi } from '@/lib/api';
import type { UserRequest, UserRequestStatus } from '@/lib/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeftIcon, RefreshCwIcon, Trash2Icon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

const statusTone: Record<UserRequestStatus, string> = {
  pending: 'bg-muted text-muted-foreground',
  processing: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  completed: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  rejected: 'bg-destructive/10 text-destructive',
};

export function UserRequestList({ repoId }: { repoId: number }) {
  const t = useTranslations('UserRequest');
  const tCommon = useTranslations('Common');
  const f = useFormatter();
  const qc = useQueryClient();

  const [status, setStatus] = useState<UserRequestStatus | 'all'>('all');
  const [deleting, setDeleting] = useState<UserRequest | null>(null);

  const q = useQuery({
    queryKey: ['user-requests', repoId, status],
    queryFn: () =>
      userRequestApi.list(repoId, {
        page_size: 50,
        status: status === 'all' ? undefined : status,
      }),
  });

  const del = useMutation({
    mutationFn: (id: number) => userRequestApi.delete(id),
    onSuccess: () => {
      toast.success(tCommon('success'));
      qc.invalidateQueries({ queryKey: ['user-requests', repoId] });
      setDeleting(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const items = q.data?.data?.list ?? [];

  return (
    <Container className="py-6 space-y-4">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href={`/repo/${repoId}`}>
            <ArrowLeftIcon className="size-4" />
            {tCommon('back')}
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <CardTitle>{t('title')}</CardTitle>
          <div className="flex items-center gap-2">
            <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
              <SelectTrigger size="sm" className="h-8 w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('filterAll')}</SelectItem>
                <SelectItem value="pending">{t('status_pending')}</SelectItem>
                <SelectItem value="processing">{t('status_processing')}</SelectItem>
                <SelectItem value="completed">{t('status_completed')}</SelectItem>
                <SelectItem value="rejected">{t('status_rejected')}</SelectItem>
              </SelectContent>
            </Select>
            <Button
              size="sm"
              variant="outline"
              onClick={() => q.refetch()}
              disabled={q.isFetching}
            >
              <RefreshCwIcon className="size-4" />
              {tCommon('refresh')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {q.isLoading && (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 rounded" />)}
            </div>
          )}
          {!q.isLoading && items.length === 0 && (
            <div className="py-10 text-center text-sm text-muted-foreground">
              {t('empty')}
            </div>
          )}
          {!q.isLoading && items.length > 0 && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('content')}</TableHead>
                    <TableHead className="w-32">{t('status')}</TableHead>
                    <TableHead className="w-44">{t('createdAt')}</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="max-w-[600px] break-words align-top">
                        {r.content}
                      </TableCell>
                      <TableCell className="align-top">
                        <Badge variant="outline" className={statusTone[r.status]}>
                          {t(`status_${r.status}`)}
                        </Badge>
                      </TableCell>
                      <TableCell className="align-top text-xs text-muted-foreground">
                        {f.dateTime(new Date(r.created_at), {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </TableCell>
                      <TableCell className="align-top text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-destructive hover:text-destructive"
                          onClick={() => setDeleting(r)}
                        >
                          <Trash2Icon className="size-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirmDelete')}</AlertDialogTitle>
            <AlertDialogDescription className="line-clamp-3">
              {deleting?.content}
            </AlertDialogDescription>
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
    </Container>
  );
}
