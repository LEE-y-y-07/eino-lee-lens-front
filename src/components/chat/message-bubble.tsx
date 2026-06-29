'use client';

import { MessageFooter } from '@/components/chat/message-footer';
import { ToolCallItem } from '@/components/chat/tool-call-item';
import { Markdown } from '@/components/markdown/markdown';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { ChatMessage } from '@/lib/types';
import { cn } from '@/lib/utils';
import { BotIcon, ChevronRightIcon, Loader2Icon, UserIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { memo, useMemo } from 'react';

// splitThinkingFinal 把 chat_assistant agent 输出的 <thinking>...</thinking><final>...</final>
// 拆成两段:思考过程 + 最终回答。两个标签都未必出现 —— 模型有时会忘记套标签直接出 markdown。
// 容错策略:
//   1. 优先提取 <final>...</final> 作为主回答,<thinking>...</thinking> 作为可折叠的思考
//   2. 如果没有任何标签,把 content 当主回答
//   3. 如果只有 <thinking> 没 <final>,主回答留空(说明还没输出最终答案)
//   4. 任何提取出的子串都再剥一遍 <thinking>/<final> 协议标签 —— 模型偶尔会嵌套
//      (例如 <thinking>step1<final>ans</final></thinking>),否则残留标签会被 ReactMarkdown
//      + rehypeRaw 当作未知 HTML tag 触发 React "unrecognized tag" warning。
function stripProtocolTags(s: string): string {
  return s.replace(/<\/?(?:thinking|final)>/g, '');
}

function splitThinkingFinal(content: string): { thinking: string; final: string } {
  if (!content) return { thinking: '', final: '' };
  let thinking = '';
  let final = '';
  // 抓所有 <thinking>...</thinking>
  const thinkingMatches = content.match(/<thinking>([\s\S]*?)<\/thinking>/g);
  if (thinkingMatches) {
    thinking = thinkingMatches
      .map((m) => stripProtocolTags(m).trim())
      .filter(Boolean)
      .join('\n\n---\n\n');
  }
  const finalMatch = content.match(/<final>([\s\S]*?)<\/final>/);
  if (finalMatch) {
    final = stripProtocolTags(finalMatch[1]).trim();
  } else {
    // 没有 final 标签:把 content 去掉所有 thinking 块后的剩余作为主回答
    const remaining = content.replace(/<thinking>[\s\S]*?<\/thinking>/g, '').trim();
    final = stripProtocolTags(remaining).trim();
  }
  return { thinking, final };
}

function MessageBubbleInner({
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
  const tChat = useTranslations('Chat');

  // 思考/最终回答拆分用 useMemo 缓存；放在任何 return 之前以遵守 Hooks 规则。
  const { thinking, final } = useMemo(
    () => splitThinkingFinal(message.content || ''),
    [message.content]
  );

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
        <div className="mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary" title={tChat('title')}>
          <BotIcon className="size-3.5" />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          {/* 助手身份小标签 —— 让用户知道这是 LEE 小助手在回答 */}
          <div className="text-xs font-medium text-muted-foreground">{tChat('title')}</div>
          {message.tool_calls && message.tool_calls.length > 0 && (
            <div className="space-y-1.5">
              {message.tool_calls.map((tc) => (
                <ToolCallItem key={tc.tool_call_id} call={tc} />
              ))}
            </div>
          )}
          {isAssistant && message.isPlaceholder ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-end gap-1">
                <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.3s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.15s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-primary/60" />
              </span>
              <span>{tChat('thinking')}</span>
            </div>
          ) : message.content ? (
            <>
              {/* 思考过程：可折叠展示，默认收起，避免占用主显示区 */}
              {thinking && (
                <Collapsible>
                  <CollapsibleTrigger className="group/think flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted">
                    <ChevronRightIcon className="size-3 transition-transform group-data-[state=open]/think:rotate-90" />
                    <span>思考过程</span>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="ml-2 mt-1 border-l-2 border-muted pl-3 text-xs text-muted-foreground">
                      <Markdown content={thinking} />
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )}
              {/* 最终回答：作为主显示，正常 markdown 渲染 */}
              {final && (
                <div className="rounded-2xl rounded-bl-sm border bg-card px-4 py-2.5">
                  <Markdown content={final} />
                  {message.status === 'streaming' && (
                    <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-primary" />
                  )}
                </div>
              )}
              {/* 既无 thinking 也无 final 时,直接渲染原始 content（兜底）*/}
              {!thinking && !final && (
                <div className="rounded-2xl rounded-bl-sm border bg-card px-4 py-2.5">
                  <Markdown content={message.content} />
                  {message.status === 'streaming' && (
                    <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-primary" />
                  )}
                </div>
              )}
            </>
          ) : null}
          {message.status === 'error' && (
            <div className="text-xs text-destructive">[error]</div>
          )}
          {message.status === 'stopped' && (
            <div className="text-xs text-muted-foreground">[stopped]</div>
          )}
          {!readOnly && isAssistant && message.status !== 'streaming' && !message.isPlaceholder && message.content && (
            <MessageFooter
              content={final || message.content}
              canRetry={isLastAssistant}
              onRetry={onRetry}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// memo：长对话流式输出时，未变化的历史消息不应随列表整体重渲染（含 Markdown 开销）。
// onRetry(chat.retry) 已是 useCallback，message 引用对未变消息保持稳定，默认浅比较即可生效。
export const MessageBubble = memo(MessageBubbleInner);
