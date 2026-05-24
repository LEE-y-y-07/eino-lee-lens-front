import { ThemeProvider } from '@/components/providers/theme-provider';
import { cn } from '@/lib/utils';
import '@/styles/globals.css';
import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { Geist, Geist_Mono } from 'next/font/google';

const sans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const mono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'LeeLens',
  description: 'An AI-powered platform that reads any Git repository into structured documentation.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(sans.variable, mono.variable, 'h-full antialiased')}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {/* 全站氛围背景层：网格 + 顶部/底部柔和光晕。fixed 定位、z-index: -1，不影响交互 */}
        <div className="bg-canvas" aria-hidden />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
