import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * 通用空状态组件：图标 + 主文字 + 描述 + 可选 CTA。
 * 用于 repo 列表 / task 列表 / 文档列表 / 聊天空状态等场景，
 * 替代之前各处散落的"一行灰文字"占位。
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  /** 紧凑模式：用于卡片内嵌的小空状态（如 doc-list / task-list） */
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'gap-2 py-8' : 'gap-3 py-16',
        className
      )}
    >
      {Icon && (
        <div
          className={cn(
            'flex items-center justify-center rounded-full bg-muted',
            compact ? 'size-12' : 'size-16'
          )}
        >
          <Icon
            className={cn(
              'text-muted-foreground',
              compact ? 'size-5' : 'size-7'
            )}
            strokeWidth={1.5}
          />
        </div>
      )}
      <div className="space-y-1">
        <p
          className={cn(
            'font-medium text-foreground',
            compact ? 'text-sm' : 'text-base'
          )}
        >
          {title}
        </p>
        {description && (
          <p className="max-w-md text-xs text-muted-foreground sm:text-sm">
            {description}
          </p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
