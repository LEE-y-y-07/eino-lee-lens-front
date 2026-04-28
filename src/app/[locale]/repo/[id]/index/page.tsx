import { DocIndexView } from '@/components/docs/doc-index-view';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

export default async function DocIndexPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const numId = Number(id);
  if (!Number.isFinite(numId) || numId <= 0) notFound();
  return <DocIndexView repoId={numId} />;
}
