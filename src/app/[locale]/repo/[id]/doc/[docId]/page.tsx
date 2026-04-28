import { DocSingleView } from '@/components/docs/doc-single-view';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

export default async function DocSinglePage({
  params,
}: {
  params: Promise<{ locale: string; id: string; docId: string }>;
}) {
  const { locale, id, docId } = await params;
  setRequestLocale(locale);
  const repoId = Number(id);
  const dId = Number(docId);
  if (!Number.isFinite(repoId) || repoId <= 0) notFound();
  if (!Number.isFinite(dId) || dId <= 0) notFound();
  return <DocSingleView repoId={repoId} docId={dId} />;
}
