'use client';

import { Container } from '@/components/layout/container';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import {
  CheckIcon,
  CopyIcon,
  InfoIcon,
  ServerIcon,
  SettingsIcon,
  WrenchIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const mcpTools = [
  {
    name: 'list_repositories',
    descKey: 'tool1Desc',
    params: ['limit', 'offset', 'status'],
  },
  {
    name: 'get_repository',
    descKey: 'tool2Desc',
    params: ['repo_id', 'repo_name', 'include_content'],
  },
  {
    name: 'search_documents',
    descKey: 'tool3Desc',
    params: ['query (required)', 'repo_id', 'limit', 'doc_type'],
  },
  {
    name: 'read_document',
    descKey: 'tool4Desc',
    params: ['doc_id (required)'],
  },
  {
    name: 'get_document_summary',
    descKey: 'tool5Desc',
    params: ['doc_id (required)'],
  },
];

const clients = ['Cursor', 'Claude Code', 'Windsurf', 'Cline', 'Roo Code'];

export function McpPage() {
  const t = useTranslations('Mcp');
  const [baseUrl, setBaseUrl] = useState('http://localhost:8080');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Prefer user-configured backend base URL, fall back to current origin.
    const override = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (override) setBaseUrl(override);
    else if (typeof window !== 'undefined') setBaseUrl(window.location.origin);
  }, []);

  const streamableUrl = `${baseUrl}/mcp/streamable`;
  const configJson = JSON.stringify(
    {
      mcpServers: {
        LeeLens: {
          type: 'streamable-http',
          url: streamableUrl,
          timeout: 30000,
        },
      },
    },
    null,
    2
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(configJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <Container className="py-8 sm:py-10 space-y-6">
      <div className="flex items-center gap-2">
        <ServerIcon className="size-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t('title')}
        </h1>
      </div>

      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="flex gap-3 pt-6">
          <InfoIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="text-sm text-muted-foreground">{t('intro')}</p>
        </CardContent>
      </Card>

      <Tabs defaultValue="status">
        <TabsList>
          <TabsTrigger value="status">
            <span className="mr-1.5 inline-block size-1.5 rounded-full bg-emerald-500" />
            {t('tabStatus')}
          </TabsTrigger>
          <TabsTrigger value="tools">
            <WrenchIcon className="mr-1.5 size-3.5" />
            {t('tabTools')}
          </TabsTrigger>
          <TabsTrigger value="config">
            <SettingsIcon className="mr-1.5 size-3.5" />
            {t('tabConfig')}
          </TabsTrigger>
        </TabsList>

        {/* Status */}
        <TabsContent value="status" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('serviceStatus')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-emerald-500 text-white hover:bg-emerald-600">
                  {t('running')}
                </Badge>
                <Badge variant="outline">Streamable HTTP</Badge>
                <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs">
                  {streamableUrl}
                </code>
              </div>
              <div>
                <div className="mb-2 text-sm font-semibold">{t('clients')}</div>
                <div className="flex flex-wrap gap-2">
                  {clients.map((c) => (
                    <Badge key={c} variant="secondary">
                      {c}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tools */}
        <TabsContent value="tools" className="mt-6">
          <div className="space-y-3">
            {mcpTools.map((tool) => (
              <Card key={tool.name}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <WrenchIcon className="size-4 text-primary" />
                    <CardTitle className="font-mono text-base">
                      {tool.name}
                    </CardTitle>
                    <Badge variant="outline">
                      {tool.params.length} {t('paramsSuffix')}
                    </Badge>
                  </div>
                  <CardDescription>{t(tool.descKey)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {tool.params.map((p) => (
                      <code
                        key={p}
                        className="rounded bg-muted px-2 py-0.5 font-mono text-xs"
                      >
                        {p}
                      </code>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Config */}
        <TabsContent value="config" className="mt-6 space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
              <div>
                <CardTitle>{t('configTitle')}</CardTitle>
                <CardDescription>{t('configDesc')}</CardDescription>
              </div>
              <Button size="sm" onClick={copy} className={cn('gap-1.5', copied && 'bg-emerald-600 hover:bg-emerald-700')}>
                {copied ? (
                  <CheckIcon className="size-4" />
                ) : (
                  <CopyIcon className="size-4" />
                )}
                {copied ? t('copied') : t('copy')}
              </Button>
            </CardHeader>
            <CardContent>
              <pre className="overflow-auto rounded-md border bg-muted/40 p-4 text-xs leading-relaxed">
                <code>{configJson}</code>
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('clientHelpTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              {(['cursor', 'claude', 'windsurf', 'others'] as const).map((k) => (
                <div key={k} className="space-y-1">
                  <div className="font-semibold text-foreground">
                    {t(`clientHelp_${k}_title`)}
                  </div>
                  <p>{t(`clientHelp_${k}_body`)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Container>
  );
}
