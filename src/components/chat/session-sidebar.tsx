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
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import type { ChatSession } from '@/lib/types';
import { cn } from '@/lib/utils';
import { MessageSquareIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

interface SessionSidebarProps {
  sessions: ChatSession[];
  loading: boolean;
  currentSessionId?: string;
  onSelect: (sessionId: string) => void;
  onCreate: () => void;
  onDelete: (sessionId: string) => void;
}

export function SessionSidebar({
  sessions,
  loading,
  currentSessionId,
  onSelect,
  onCreate,
  onDelete,
}: SessionSidebarProps) {
  const t = useTranslations('Chat');
  const tCommon = useTranslations('Common');
  const f = useFormatter();
  const [deleting, setDeleting] = useState<ChatSession | null>(null);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b p-3">
        <Button size="sm" className="w-full gap-1.5" onClick={onCreate}>
          <PlusIcon className="size-4" />
          {t('newChat')}
        </Button>
      </div>
      <ScrollArea className="flex-1">
        {loading && (
          <div className="space-y-2 p-3">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 rounded" />)}
          </div>
        )}
        {!loading && sessions.length === 0 && (
          <div className="px-3 py-6 text-xs text-muted-foreground">
            {t('noSessions')}
          </div>
        )}
        <ul className="space-y-0.5 p-2">
          {sessions.map((s) => {
            const active = currentSessionId === s.session_id;
            return (
              <li key={s.session_id}>
                <div
                  className={cn(
                    'group flex items-center gap-1 rounded-md transition-colors',
                    active ? 'bg-accent' : 'hover:bg-accent/60'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(s.session_id)}
                    className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left"
                  >
                    <MessageSquareIcon
                      className={cn(
                        'size-3.5 shrink-0',
                        active ? 'text-foreground' : 'text-muted-foreground'
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className={cn(
                          'truncate text-sm',
                          active ? 'font-medium text-foreground' : 'text-muted-foreground'
                        )}
                      >
                        {s.title || t('untitled')}
                      </div>
                      <div className="truncate text-[10px] text-muted-foreground">
                        {f.dateTime(new Date(s.updated_at), {
                          dateStyle: 'short',
                        })}
                      </div>
                    </div>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 shrink-0 text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleting(s);
                    }}
                  >
                    <Trash2Icon className="size-3.5" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </ScrollArea>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirmDelete')}</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting?.title || t('untitled')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleting) onDelete(deleting.session_id);
                setDeleting(null);
              }}
            >
              {tCommon('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
