import { Container } from '@/components/layout/container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BotIcon,
  DatabaseIcon,
  FileDownIcon,
  NetworkIcon,
  PlugZapIcon,
  WorkflowIcon,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';

export async function Features() {
  const t = await getTranslations('Home');

  const items = [
    { icon: BotIcon, key: 1 },
    { icon: WorkflowIcon, key: 2 },
    { icon: NetworkIcon, key: 3 },
    { icon: FileDownIcon, key: 4 },
    { icon: DatabaseIcon, key: 5 },
    { icon: PlugZapIcon, key: 6 },
  ] as const;

  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {t('featuresTitle')}
          </h2>
          <p className="mt-3 text-muted-foreground">{t('featuresSubtitle')}</p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ icon: Icon, key }) => (
            <Card key={key} className="transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="mb-3 inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>
                <CardTitle className="text-lg">
                  {t(`feature${key}Title` as 'feature1Title')}
                </CardTitle>
                <CardDescription>
                  {t(`feature${key}Desc` as 'feature1Desc')}
                </CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
