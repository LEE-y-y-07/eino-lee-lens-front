import { DocCopilot } from '@/components/chat/doc-copilot';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

export default async function ChatSessionPage({
  params,
}: {
  params: Promise<{ locale: string; id: string; sessionId: string }>;
}) {
  const { locale, id, sessionId } = await params;
  setRequestLocale(locale);
  const repoId = Number(id);
  if (!Number.isFinite(repoId) || repoId <= 0) notFound();
  if (!sessionId) notFound();
  return <DocCopilot repoId={repoId} initialSessionId={sessionId} />;
}
