import { ThemeProvider } from '@/components/providers/theme-provider';
import { cn } from '@/lib/utils';
import '@/styles/globals.css';
import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { Geist, Geist_Mono } from 'next/font/google';

const sans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const mono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
// 衬线大标题不再走 next/font/google（部分网络环境无法访问 Google Fonts）。
// 改为在 globals.css 的 --font-serif 中使用系统衬线字体栈，
// 这样在 macOS / iOS / Windows / Android 都能落到一个像样的"编辑级"衬线，
// 同时彻底避免运行时下载失败导致的 500。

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
        <div className="bg-canvas" aria-hidden />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
