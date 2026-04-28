import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-8', className)}
      aria-label="LeeLens Logo"
    >
      <rect width="32" height="32" rx="7" fill="oklch(0.488 0.217 264.376)" />
      <text
        x="16"
        y="21.5"
        textAnchor="middle"
        fontFamily="system-ui, sans-serif"
        fontWeight="700"
        fontSize="13"
        letterSpacing="-0.5"
        fill="white"
      >
        LL
      </text>
    </svg>
  );
}
