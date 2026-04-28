'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { SendIcon, SquareIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type KeyboardEvent, useRef, useState } from 'react';

interface ChatInputProps {
  onSend: (content: string) => void;
  onStop?: () => void;
  disabled?: boolean;
  isStreaming?: boolean;
}

export function ChatInput({ onSend, onStop, disabled, isStreaming }: ChatInputProps) {
  const t = useTranslations('Chat');
  const [value, setValue] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);

  const submit = () => {
    const text = value.trim();
    if (!text || disabled || isStreaming) return;
    onSend(text);
    setValue('');
    // auto-resize reset
    if (ref.current) ref.current.style.height = 'auto';
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="relative rounded-xl border bg-background shadow-sm focus-within:ring-2 focus-within:ring-ring">
      <Textarea
        ref={ref}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          e.target.style.height = 'auto';
          e.target.style.height = `${Math.min(e.target.scrollHeight, 240)}px`;
        }}
        onKeyDown={handleKey}
        placeholder={t('placeholder')}
        disabled={disabled}
        rows={1}
        className={cn(
          'min-h-[56px] resize-none border-0 bg-transparent px-4 py-3 pr-14',
          'focus-visible:ring-0 focus-visible:ring-offset-0'
        )}
      />
      <div className="absolute bottom-2 right-2">
        {isStreaming ? (
          <Button
            type="button"
            size="icon"
            variant="destructive"
            className="size-9 rounded-lg"
            onClick={onStop}
          >
            <SquareIcon className="size-4" />
          </Button>
        ) : (
          <Button
            type="button"
            size="icon"
            className="size-9 rounded-lg"
            onClick={submit}
            disabled={disabled || !value.trim()}
          >
            <SendIcon className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
