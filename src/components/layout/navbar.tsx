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

// 管理类入口收进右上齿轮 dropdown，避免顶栏一字排开。
// 主导航不再单独渲染"首页"——logo 本身就是回首页入口，避免冗余。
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
  const pathname = usePathname();
  const scrolled = useScroll(20);

  return (
    <header
      className={cn(
        'sticky inset-x-0 top-0 z-40 py-3 transition-all duration-300',
        // 滚动后：仅靠 ::after 的渐变 1px 描边代替死板 border-b
        scrolled && 'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-border after:to-transparent'
      )}
    >
      {scrolled && (
        <div
          // 玻璃层：bg/65 + saturate 拉满 + 较强 blur，靠近一线产品（Linear / Vercel）的质感
          className="absolute inset-0 z-0 bg-background/65 backdrop-blur-xl backdrop-saturate-150"
          aria-hidden="true"
        />
      )}
      <div className="relative z-10">
        <Container>
          <nav
            aria-label="Main navigation"
            className="flex items-center justify-between gap-4"
          >
            <Link
              href="/"
              aria-label="Home"
              className="flex shrink-0 items-center gap-2"
            >
              <Logo />
              <span className="text-lg font-semibold tracking-tight">
                {tBrand('name')}
              </span>
            </Link>

            <div className="flex items-center gap-1">
              {/* 管理类入口齿轮 dropdown：admin 当前页时齿轮按钮主色高亮 */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      'size-8',
                      ADMIN_ITEMS.some((it) => pathname.startsWith(it.href)) &&
                        'text-primary'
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
