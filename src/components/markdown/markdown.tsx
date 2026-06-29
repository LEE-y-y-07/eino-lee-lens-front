'use client';

import { CodeBlock } from '@/components/markdown/code-block';
import { Mermaid } from '@/components/markdown/mermaid';
import { documentApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import ReactMarkdown, { type Options } from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { useMemo } from 'react';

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
  // 仅当内容含代码块时才启用代码高亮 pass，纯文字文档跳过高亮处理开销。
  // 注意：rehype-highlight 为静态依赖，这里只省运行时处理，不减小打包体积。
  const rehypePlugins = useMemo<Options['rehypePlugins']>(() => {
    if (content.includes('```') || content.includes('~~~')) {
      return [
        rehypeSlug,
        [rehypeHighlight, { detect: true, ignoreMissing: true }],
      ];
    }
    return [rehypeSlug];
  }, [content]);
  return (
    <div className={cn('markdown-body', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={rehypePlugins}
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
