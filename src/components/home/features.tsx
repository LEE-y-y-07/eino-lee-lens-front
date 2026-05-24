import { Container } from '@/components/layout/container';
import { cn } from '@/lib/utils';
import {
  BotIcon,
  DatabaseIcon,
  FileDownIcon,
  NetworkIcon,
  PlugZapIcon,
  WorkflowIcon,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';

/**
 * Features —— 编辑级 bento 网格
 *
 * 布局思路（lg 6 列）：
 *  ┌───────────┬───────────┬─────┐
 *  │  01 大卡  │  02 中卡  │ 03  │
 *  │  span-3   │   span-2  │     │
 *  │  row-2    │           │ row1│
 *  │           ├─────┬─────┤     │
 *  │           │ 04  │ 05  │ 06  │
 *  │           │     │     │     │
 *  └───────────┴─────┴─────┴─────┘
 *
 * 每张卡：editorial eyebrow（01 — Editorial）+ 衬线大标题 + 细描述。
 * 第 1 张为头条卡，叠加几何装饰条；其它卡走克制纸面风。
 */
export async function Features() {
  const t = await getTranslations('Home');
  const tEd = await getTranslations('Editorial');

  const items = [
    {
      icon: BotIcon,
      key: 1,
      eyebrow: tEd('feature1Eyebrow'),
      // grid 跨度 —— 头条
      cls: 'lg:col-span-3 lg:row-span-2 min-h-[280px]',
      tone: 'hero',
    },
    {
      icon: WorkflowIcon,
      key: 2,
      eyebrow: tEd('feature2Eyebrow'),
      cls: 'lg:col-span-2 lg:row-span-1',
      tone: 'plain',
    },
    {
      icon: NetworkIcon,
      key: 3,
      eyebrow: tEd('feature3Eyebrow'),
      cls: 'lg:col-span-1 lg:row-span-1',
      tone: 'plain',
    },
    {
      icon: FileDownIcon,
      key: 4,
      eyebrow: tEd('feature4Eyebrow'),
      cls: 'lg:col-span-1 lg:row-span-1',
      tone: 'plain',
    },
    {
      icon: DatabaseIcon,
      key: 5,
      eyebrow: tEd('feature5Eyebrow'),
      cls: 'lg:col-span-1 lg:row-span-1',
      tone: 'plain',
    },
    {
      icon: PlugZapIcon,
      key: 6,
      eyebrow: tEd('feature6Eyebrow'),
      cls: 'lg:col-span-1 lg:row-span-1',
      tone: 'plain',
    },
  ] as const;

  return (
    <section className="relative py-20 sm:py-28">
      <Container>
        {/* Section 头：左对齐双行 + 右细线 */}
        <div className="mb-12 flex flex-col gap-3 sm:mb-16 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="max-w-2xl">
            <span className="editorial-eyebrow">{tEd('featuresKicker')}</span>
            <h2 className="font-serif-display mt-4 text-balance text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {t('featuresTitle')}
            </h2>
            <p className="font-serif-display mt-3 max-w-xl text-lg italic text-primary/85 sm:text-xl">
              {tEd('featuresLede')}
            </p>
          </div>
          <p className="text-sm text-muted-foreground sm:max-w-xs sm:text-right">
            {t('featuresSubtitle')}
          </p>
        </div>

        {/* bento 网格：lg 起 6 列 + 自动行高 */}
        <div className="grid auto-rows-[minmax(160px,_auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6 stagger-fade-up">
          {items.map(({ icon: Icon, key, eyebrow, cls, tone }) => (
            <FeatureCard
              key={key}
              Icon={Icon}
              eyebrow={eyebrow}
              title={t(`feature${key}Title` as 'feature1Title')}
              desc={t(`feature${key}Desc` as 'feature1Desc')}
              className={cls}
              tone={tone}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

function FeatureCard({
  Icon,
  eyebrow,
  title,
  desc,
  className,
  tone,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  eyebrow: string;
  title: string;
  desc: string;
  className?: string;
  tone: 'hero' | 'plain';
}) {
  const isHero = tone === 'hero';
  return (
    <article
      className={cn(
        'floating-card relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/70 bg-card p-6 sm:p-7',
        isHero && 'lg:p-9',
        className,
      )}
    >
      {/* 头条卡：右上角装饰几何（同心环） */}
      {isHero && (
        <svg
          aria-hidden
          viewBox="0 0 200 200"
          className="absolute -right-16 -top-16 size-72 text-primary/30 lg:-right-10 lg:-top-10 lg:size-80"
        >
          <circle cx="100" cy="100" r="40" stroke="currentColor" strokeWidth="0.6" fill="none" />
          <circle cx="100" cy="100" r="60" stroke="currentColor" strokeWidth="0.6" fill="none" />
          <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="0.6" fill="none" />
          <circle cx="100" cy="100" r="100" stroke="currentColor" strokeWidth="0.6" fill="none" />
          <circle cx="100" cy="100" r="3" fill="currentColor" />
        </svg>
      )}

      <header className="relative">
        <div className="flex items-center justify-between">
          <span className="font-numeric text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {eyebrow}
          </span>
          <span
            className={cn(
              'inline-flex size-9 items-center justify-center rounded-lg ring-1 ring-inset',
              'bg-gradient-to-br from-primary/15 to-primary/5 text-primary ring-primary/20',
            )}
          >
            <Icon className="size-4" />
          </span>
        </div>

        <h3
          className={cn(
            'font-serif-display mt-6 text-balance leading-snug',
            isHero ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl',
          )}
        >
          {title}
        </h3>
      </header>

      <p
        className={cn(
          'relative mt-4 text-sm leading-relaxed text-muted-foreground',
          isHero && 'mt-6 sm:text-base sm:leading-relaxed lg:max-w-md',
        )}
      >
        {desc}
      </p>
    </article>
  );
}
