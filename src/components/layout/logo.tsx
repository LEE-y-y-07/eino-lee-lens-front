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
      <defs>
        <linearGradient
          id="leelens-logo-grad"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="oklch(0.65 0.18 200)" />
          <stop offset="100%" stopColor="oklch(0.5 0.2 230)" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="7" fill="url(#leelens-logo-grad)" />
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
