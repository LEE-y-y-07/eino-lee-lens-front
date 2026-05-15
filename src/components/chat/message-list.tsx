'use client';

import { MessageBubble } from '@/components/chat/message-bubble';
import { EmptyState } from '@/components/ui/empty-state';
import type { ChatMessage } from '@/lib/types';
import { MessageSquareIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef } from 'react';

export function MessageList({
  messages,
  loading,
  onRetry,
  readOnly,
}: {
  messages: ChatMessage[];
  loading?: boolean;
  onRetry?: () => void;
  readOnly?: boolean;
}) {
  const t = useTranslations('Chat');
  const endRef = useRef<HTMLDivElement>(null);

  const lastAssistantIndex = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant') return i;
    }
    return -1;
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        {t('loadingMessages')}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <EmptyState
          icon={MessageSquareIcon}
          title={t('emptyConversation')}
          description={t('emptyConversationHint')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((m, i) => (
        <MessageBubble
          key={m.message_id}
          message={m}
          isLastAssistant={i === lastAssistantIndex}
          readOnly={readOnly}
          onRetry={onRetry}
        />
      ))}
      <div ref={endRef} />
    </div>
  );
}
