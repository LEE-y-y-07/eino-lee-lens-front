'use client';

import { CodeBlock } from '@/components/markdown/code-block';
import { Mermaid } from '@/components/markdown/mermaid';
import { documentApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

interface MarkdownProps {
  content: string;
  className?: string;
  /**
   * 当传入 docId 时，Markdown 内的相对路径链接会被识别为源码引用，
   * 点击会打开后端 /api/doc/:docId/redirect 接口（302 到真实代码托管地址）。
   */
  docId?: number;
}

export function Markdown({ content, className, docId }: MarkdownProps) {
  return (
    <div className={cn('markdown-body', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeRaw,
          rehypeSlug,
          [rehypeHighlight, { detect: true, ignoreMissing: true }],
        ]}
        components={{
          pre({ children, ...props }) {
            return <CodeBlock {...props}>{children}</CodeBlock>;
          },
          code({ className, children, ...props }) {
            const lang = /language-(\w+)/.exec(className || '')?.[1];
            if (lang === 'mermaid') {
              return <Mermaid code={String(children).trim()} />;
            }
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          a({ href, children, onClick, ...props }) {
            const isRelative =
              href &&
              !href.startsWith('http') &&
              !href.startsWith('mailto:') &&
              !href.startsWith('/') &&
              !href.startsWith('#');
            const isExternal =
              href && (href.startsWith('http') || href.startsWith('mailto:'));

            const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
              onClick?.(e);
              if (isRelative && href && docId) {
                e.preventDefault();
                window.open(
                  documentApi.redirectUrl(docId, href),
                  '_blank',
                  'noopener,noreferrer'
                );
              }
            };

            return (
              <a
                href={href}
                onClick={handleClick}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                {...props}
              >
                {children}
              </a>
            );
          },
          table({ children, ...props }) {
            return (
              <div className="my-4 overflow-x-auto rounded-md border">
                <table {...props}>{children}</table>
              </div>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
