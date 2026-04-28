'use client';

import { cn } from '@/lib/utils';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';

export function CodeBlock({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLPreElement>) {
  const [copied, setCopied] = useState(false);
  const code = extractText(children);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="group relative my-4">
      <button
        type="button"
        onClick={copy}
        className={cn(
          'absolute right-2 top-2 z-10 inline-flex size-7 items-center justify-center rounded-md border bg-background/70 backdrop-blur text-muted-foreground',
          'opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground'
        )}
        aria-label={copied ? 'Copied' : 'Copy'}
      >
        {copied ? (
          <CheckIcon className="size-3.5 text-emerald-500" />
        ) : (
          <CopyIcon className="size-3.5" />
        )}
      </button>
      <pre
        className={cn(
          'overflow-x-auto rounded-md border bg-muted/50 p-4 text-sm leading-relaxed',
          className
        )}
        {...rest}
      >
        {children}
      </pre>
    </div>
  );
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (node && typeof node === 'object' && 'props' in node) {
    const el = node as { props?: { children?: React.ReactNode } };
    return extractText(el.props?.children);
  }
  return '';
}
