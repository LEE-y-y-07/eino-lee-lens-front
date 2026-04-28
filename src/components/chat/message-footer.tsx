'use client';

import { Button } from '@/components/ui/button';
import { CheckIcon, CopyIcon, RefreshCwIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

interface MessageFooterProps {
  content: string;
  canRetry?: boolean;
  onRetry?: () => void;
}

export function MessageFooter({ content, canRetry, onRetry }: MessageFooterProps) {
  const tCommon = useTranslations('Common');
  const tChat = useTranslations('Chat');
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="mt-1 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7 text-muted-foreground hover:text-foreground"
        aria-label={copied ? tCommon('copied') : 'Copy'}
        onClick={copy}
      >
        {copied ? (
          <CheckIcon className="size-3.5 text-emerald-500" />
        ) : (
          <CopyIcon className="size-3.5" />
        )}
      </Button>
      {canRetry && onRetry && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 text-muted-foreground hover:text-foreground"
          aria-label={tChat('retry')}
          onClick={onRetry}
        >
          <RefreshCwIcon className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
