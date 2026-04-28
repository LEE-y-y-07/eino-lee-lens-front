import { UserRequestList } from '@/components/user-requests/user-request-list';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

export default async function UserRequestsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const repoId = Number(id);
  if (!Number.isFinite(repoId) || repoId <= 0) notFound();
  return <UserRequestList repoId={repoId} />;
}
