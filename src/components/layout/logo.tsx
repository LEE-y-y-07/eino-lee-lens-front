import { cn } from '@/lib/utils';

/**
 * LeeLens Logo
 * - 几何含义：垂直书脊（spine）+ 透镜圆环（lens）+ 焦点小圆 → "为代码本撰写的透视镜"
 * - 配色绑定主题色，深浅色自动适配
 * - 静态、无渐变（去除 AI 工具典型紫蓝渐变感），通过留白与节奏表达精致
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-8 text-primary', className)}
      aria-label="LeeLens Logo"
    >
      {/* 书脊：左侧 1px 立柱，象征书本/代码仓库 */}
      <rect
        x="6"
        y="5"
        width="2"
        height="22"
        rx="1"
        fill="currentColor"
      />
      {/* 透镜外环 */}
      <circle
        cx="20"
        cy="16"
        r="7.5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      {/* 焦点 */}
      <circle cx="20" cy="16" r="2" fill="currentColor" />
      {/* 透镜手柄 —— 在书脊与透镜之间形成"伸出"的视觉关系 */}
      <line
        x1="14"
        y1="22"
        x2="9"
        y2="27"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
