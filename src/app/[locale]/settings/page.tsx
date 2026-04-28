import { AgentEditor } from '@/components/agents/agent-editor';
import { ApiKeyList } from '@/components/api-keys/api-key-list';
import { Container } from '@/components/layout/container';
import { TaskMonitor } from '@/components/task-monitor/task-monitor';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { getTranslations, setRequestLocale } from 'next-intl/server';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Settings' });
  return { title: t('title') };
}

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Settings');

  return (
    <Container className="py-8 sm:py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t('title')}
        </h1>
      </div>
      <Tabs defaultValue="api-keys">
        <TabsList>
          <TabsTrigger value="api-keys">{t('tabApiKeys')}</TabsTrigger>
          <TabsTrigger value="tasks">{t('tabTaskMonitor')}</TabsTrigger>
          <TabsTrigger value="agents">{t('tabAgents')}</TabsTrigger>
        </TabsList>
        <TabsContent value="api-keys" className="mt-6">
          <ApiKeyList />
        </TabsContent>
        <TabsContent value="tasks" className="mt-6">
          <TaskMonitor />
        </TabsContent>
        <TabsContent value="agents" className="mt-6">
          <AgentEditor />
        </TabsContent>
      </Tabs>
    </Container>
  );
}
