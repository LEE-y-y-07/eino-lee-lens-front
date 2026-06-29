'use client';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { ToolCall } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  CircleXIcon,
  Loader2Icon,
  WrenchIcon,
} from 'lucide-react';
import { memo, useState } from 'react';

function ToolCallItemInner({ call }: { call: ToolCall }) {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg border bg-muted/30">
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted/40"
        >
          <Status status={call.status} />
          <WrenchIcon className="size-3.5 text-muted-foreground" />
          <span className="font-mono text-xs">{call.tool_name}</span>
          <span className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
            {call.duration_ms > 0 && <span>{(call.duration_ms / 1000).toFixed(2)}s</span>}
            <ChevronDownIcon
              className={cn('size-3.5 transition-transform', open && 'rotate-180')}
            />
          </span>
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t">
        <div className="space-y-3 p-3 text-xs">
          <Section title="Arguments">
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-muted-foreground">
              {formatArgs(call.arguments)}
            </pre>
          </Section>
          {call.result && (
            <Section title="Result">
              <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded bg-background p-2 font-mono text-muted-foreground">
                {call.result}
              </pre>
            </Section>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

// memo：流式输出时大量工具调用项并存，未变化的项不应随消息更新整体重渲染。
export const ToolCallItem = memo(ToolCallItemInner);

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  );
}

function Status({ status }: { status: ToolCall['status'] }) {
  if (status === 'running' || status === 'pending')
    return <Loader2Icon className="size-3.5 animate-spin text-blue-500" />;
  if (status === 'completed')
    return <CheckCircle2Icon className="size-3.5 text-emerald-500" />;
  if (status === 'error') return <CircleXIcon className="size-3.5 text-destructive" />;
  return <WrenchIcon className="size-3.5 text-muted-foreground" />;
}

function formatArgs(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}
