'use client';

import { Logo } from '@/components/layout/logo';
import { Container } from '@/components/layout/container';
import { ModeSwitcher } from '@/components/layout/mode-switcher';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { Button } from '@/components/ui/button';
import { Link, usePathname } from '@/i18n/navigation';
import { useScroll } from '@/hooks/use-scroll';
import { cn } from '@/lib/utils';
import { ExternalLinkIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface NavItem {
  key: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { key: 'home', href: '/' },
  { key: 'sync', href: '/sync' },
  { key: 'mcp', href: '/mcp' },
  { key: 'apiKeys', href: '/api-keys' },
  { key: 'settings', href: '/settings' },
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
        scrolled && 'border-b'
      )}
    >
      {scrolled && (
        <div
          className="absolute inset-0 z-0 bg-background/70 backdrop-blur-md"
          aria-hidden="true"
        />
      )}
      <div className="relative z-10">
        <Container>
          <nav
            aria-label="Main navigation"
            className="flex items-center justify-between gap-4"
          >
            <Link href="/" aria-label="Home" className="flex items-center gap-2 shrink-0">
              <Logo />
              <span className="text-lg font-semibold tracking-tight">
                {tBrand('name')}
              </span>
            </Link>

            <ul className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className={cn(
                        'inline-flex items-center rounded-md px-3 py-2 text-sm font-medium',
                        'text-muted-foreground transition-colors hover:text-foreground',
                        active && 'text-foreground'
                      )}
                    >
                      {tNav(item.key as keyof IntlMessages['Nav'])}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-1">
              <ModeSwitcher />
              <LocaleSwitcher />
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label={tCommon('github')}
              >
                <a
                  href="https://github.com/weibaohui/openDeepWiki"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLinkIcon className="size-4" />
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
