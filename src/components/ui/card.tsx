"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Card —— 全站浮起卡片
 *
 * 视觉：
 * - 静态：1px 内描边 + 极弱多层阴影 + 顶部 1px 高光线（::before）
 * - hover：上浮 4px、阴影加深、边框主色化、内嵌 spotlight 光斑跟随鼠标（::after）
 *
 * 鼠标位置通过 onMouseMove 写入 CSS 变量 --mx / --my，由 .floating-card::after 消费。
 * 这里改为 client 组件，但因 Card 通常作为叶子节点使用，对页面 server/client 边界
 * 影响可控；如某处确实需要 server-only 渲染再单独退化处理。
 *
 * 通过 `interactive` prop 关闭 hover/spotlight（用于纯展示型卡片，如 EmptyState 容器）。
 */
function Card({
  className,
  size = "default",
  interactive = true,
  onMouseMove,
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  /** 是否启用浮起 + spotlight 交互，默认 true */
  interactive?: boolean
}) {
  const handleMouseMove = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (interactive) {
        const rect = e.currentTarget.getBoundingClientRect()
        const mx = ((e.clientX - rect.left) / rect.width) * 100
        const my = ((e.clientY - rect.top) / rect.height) * 100
        e.currentTarget.style.setProperty("--mx", `${mx}%`)
        e.currentTarget.style.setProperty("--my", `${my}%`)
      }
      onMouseMove?.(e)
    },
    [interactive, onMouseMove],
  )

  return (
    <div
      data-slot="card"
      data-size={size}
      onMouseMove={handleMouseMove}
      className={cn(
        "group/card flex flex-col gap-4 overflow-hidden rounded-xl border border-border/60 bg-card py-4 text-sm text-card-foreground has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:gap-3 data-[size=sm]:py-3 data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        interactive && "floating-card",
        !interactive && "shadow-xs",
        className,
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-4 group-data-[size=sm]/card:px-3 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-4 group-data-[size=sm]/card:[.border-b]:pb-3",
        className,
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className,
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className,
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-4 group-data-[size=sm]/card:px-3", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-xl border-t bg-muted/50 p-4 group-data-[size=sm]/card:p-3",
        className,
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
