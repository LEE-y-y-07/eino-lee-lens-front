import { McpPage } from '@/components/mcp/mcp-page';
import { setRequestLocale } from 'next-intl/server';

export default async function MCPRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <McpPage />;
}
