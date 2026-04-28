import { Hero } from '@/components/home/hero';
import { Features } from '@/components/home/features';
import { RecentRepos } from '@/components/home/recent-repos';
import { setRequestLocale } from 'next-intl/server';

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <Features />
      <RecentRepos />
    </>
  );
}
