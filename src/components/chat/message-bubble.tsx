'use client';

import { MessageFooter } from '@/components/chat/message-footer';
import { ToolCallItem } from '@/components/chat/tool-call-item';
import { Markdown } from '@/components/markdown/markdown';
import type { ChatMessage } from '@/lib/types';
import { cn } from '@/lib/utils';
import { BotIcon, Loader2Icon, UserIcon } from 'lucide-react';

export function MessageBubble({
  message,
  isLastAssistant,
  readOnly,
  onRetry,
}: {
  message: ChatMessage;
  isLastAssistant?: boolean;
  readOnly?: boolean;
  onRetry?: () => void;
}) {
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="group flex max-w-[85%] items-start gap-2">
          <div className="flex flex-col items-end">
            <div
              className={cn(
                'rounded-2xl rounded-br-sm px-4 py-2.5 text-sm',
                'bg-primary text-primary-foreground'
              )}
            >
              <div className="whitespace-pre-wrap break-words">
                {message.content}
              </div>
            </div>
            {!readOnly && (
              <MessageFooter content={message.content} />
            )}
          </div>
          <div className="mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <UserIcon className="size-3.5" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="group flex w-full max-w-[92%] items-start gap-2">
        <div className="mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <BotIcon className="size-3.5" />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          {message.tool_calls && message.tool_calls.length > 0 && (
            <div className="space-y-1.5">
              {message.tool_calls.map((tc) => (
                <ToolCallItem key={tc.tool_call_id} call={tc} />
              ))}
            </div>
          )}
          {isAssistant && message.isPlaceholder ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2Icon className="size-3.5 animate-spin" />
              <span>…</span>
            </div>
          ) : message.content ? (
            <div className="rounded-2xl rounded-bl-sm border bg-card px-4 py-2.5">
              <Markdown content={message.content} />
              {message.status === 'streaming' && (
                <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-primary" />
              )}
            </div>
          ) : null}
          {message.status === 'error' && (
            <div className="text-xs text-destructive">[error]</div>
          )}
          {message.status === 'stopped' && (
            <div className="text-xs text-muted-foreground">[stopped]</div>
          )}
          {!readOnly && isAssistant && message.status !== 'streaming' && !message.isPlaceholder && message.content && (
            <MessageFooter
              content={message.content}
              canRetry={isLastAssistant}
              onRetry={onRetry}
            />
          )}
        </div>
      </div>
    </div>
  );
}
