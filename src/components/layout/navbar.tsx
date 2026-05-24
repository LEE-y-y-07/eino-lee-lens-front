'use client';

import { Logo } from '@/components/layout/logo';
import { Container } from '@/components/layout/container';
import { ModeSwitcher } from '@/components/layout/mode-switcher';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Link, usePathname } from '@/i18n/navigation';
import { useScroll } from '@/hooks/use-scroll';
import { cn } from '@/lib/utils';
import {
  DatabaseIcon,
  KeyRoundIcon,
  MailIcon,
  MenuIcon,
  PlugIcon,
  SettingsIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

const ADMIN_ITEMS: { key: string; href: string; icon: typeof SettingsIcon }[] = [
  { key: 'sync', href: '/sync', icon: DatabaseIcon },
  { key: 'mcp', href: '/mcp', icon: PlugIcon },
  { key: 'apiKeys', href: '/api-keys', icon: KeyRoundIcon },
  { key: 'settings', href: '/settings', icon: SettingsIcon },
];

export function Navbar() {
  const tBrand = useTranslations('Brand');
  const tNav = useTranslations('Nav');
  const tCommon = useTranslations('Common');
  const tEditorial = useTranslations('Editorial');
  const pathname = usePathname();
  const scrolled = useScroll(20);

  // 期号：用日期作为"刊号"，提升编辑感（每天看像一份日报）
  const issueLabel = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  })
    .format(new Date())
    .toUpperCase();

  return (
    <header
      className={cn(
        'sticky inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled &&
          'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-border after:to-transparent',
      )}
    >
      {scrolled && (
        <div
          className="absolute inset-0 z-0 bg-background/70 backdrop-blur-xl backdrop-saturate-150"
          aria-hidden="true"
        />
      )}
      <div className="relative z-10">
        <Container>
          <nav
            aria-label="Main navigation"
            className="flex items-center justify-between gap-4 py-3"
          >
            <Link
              href="/"
              aria-label="Home"
              className="group flex shrink-0 items-baseline gap-3"
            >
              <Logo className="size-7 self-center transition-transform group-hover:rotate-[-6deg]" />
              <span className="font-serif-display text-xl leading-none tracking-tight">
                {tBrand('name')}
              </span>
              {/* 刊号：右侧细分隔 + 大写 mono 标签，营造刊物质感 */}
              <span
                aria-hidden
                className="hidden items-center gap-2 pl-3 ml-1 border-l border-border/60 sm:flex"
              >
                <span className="font-numeric text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {tEditorial('issue')} · {issueLabel}
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-1">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      'size-8',
                      ADMIN_ITEMS.some((it) => pathname.startsWith(it.href)) &&
                        'text-primary',
                    )}
                    title={tCommon('manage')}
                    aria-label={tCommon('manage')}
                  >
                    <MenuIcon className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  {ADMIN_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = pathname.startsWith(item.href);
                    return (
                      <DropdownMenuItem
                        key={item.key}
                        asChild
                        className={cn(active && 'text-primary')}
                      >
                        <Link href={item.href}>
                          <Icon className="mr-2 size-4" />
                          {tNav(item.key as keyof IntlMessages['Nav'])}
                        </Link>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              <ModeSwitcher />
              <LocaleSwitcher />
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="size-8"
                title={tCommon('contact')}
                aria-label={tCommon('contact')}
              >
                <a href="mailto:lyyitcode@163.com?subject=LeeLens%20%E5%8F%8D%E9%A6%88">
                  <MailIcon className="size-4" />
                </a>
              </Button>
            </div>
          </nav>
        </Container>
      </div>
    </header>
  );
}

type IntlMessages = {
  Nav: {
    home: string;
    sync: string;
    mcp: string;
    apiKeys: string;
    settings: string;
  };
};
