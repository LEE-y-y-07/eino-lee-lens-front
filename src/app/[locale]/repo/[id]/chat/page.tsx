import { DocCopilot } from '@/components/chat/doc-copilot';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

export default async function ChatPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const repoId = Number(id);
  if (!Number.isFinite(repoId) || repoId <= 0) notFound();
  return <DocCopilot repoId={repoId} />;
}
