import { RepoDetail } from '@/components/repo/repo-detail';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

export default async function RepoDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const numId = Number(id);
  if (!Number.isFinite(numId) || numId <= 0) notFound();
  return <RepoDetail id={numId} />;
}
