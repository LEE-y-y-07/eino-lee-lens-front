import { SyncPage } from '@/components/sync/sync-page';
import { setRequestLocale } from 'next-intl/server';

export default async function SyncRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SyncPage />;
}
