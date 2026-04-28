'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { apiKeyApi } from '@/lib/api';
import type { APIKey } from '@/lib/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ApiKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: APIKey | null;
}

export function ApiKeyDialog({ open, onOpenChange, editing }: ApiKeyDialogProps) {
  const t = useTranslations('ApiKey');
  const tCommon = useTranslations('Common');
  const qc = useQueryClient();

  const [form, setForm] = useState<Partial<APIKey>>({
    name: '',
    provider: 'openai',
    base_url: 'https://api.openai.com/v1',
    api_key: '',
    model: 'gpt-4o',
    priority: 0,
    status: 'enabled',
  });

  useEffect(() => {
    if (open) {
      if (editing) {
        setForm({ ...editing, api_key: '' });
      } else {
        setForm({
          name: '',
          provider: 'openai',
          base_url: 'https://api.openai.com/v1',
          api_key: '',
          model: 'gpt-4o',
          priority: 0,
          status: 'enabled',
        });
      }
    }
  }, [open, editing]);

  const save = useMutation({
    mutationFn: (data: Partial<APIKey>) => {
      const payload = { ...data };
      if (editing && !payload.api_key) delete payload.api_key;
      return editing
        ? apiKeyApi.update(editing.id, payload)
        : apiKeyApi.create(payload);
    },
    onSuccess: () => {
      toast.success(tCommon('success'));
      qc.invalidateQueries({ queryKey: ['api-keys'] });
      qc.invalidateQueries({ queryKey: ['api-keys-stats'] });
      onOpenChange(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? t('edit') : t('addNew')}</DialogTitle>
          <DialogDescription>{t('subtitle')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="apk-name">{t('name')}</Label>
            <Input
              id="apk-name"
              required
              value={form.name || ''}
              placeholder={t('namePlaceholder')}
              onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>{t('provider')}</Label>
              <Select
                value={form.provider || 'openai'}
                onValueChange={(v) => setForm((s) => ({ ...s, provider: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI</SelectItem>
                  <SelectItem value="anthropic">Anthropic</SelectItem>
                  <SelectItem value="deepseek">DeepSeek</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="apk-priority">{t('priority')}</Label>
              <Input
                id="apk-priority"
                type="number"
                min={0}
                value={form.priority ?? 0}
                onChange={(e) =>
                  setForm((s) => ({ ...s, priority: Number(e.target.value) }))
                }
              />
              <p className="text-xs text-muted-foreground">{t('priorityHelp')}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apk-url">{t('baseUrl')}</Label>
            <Input
              id="apk-url"
              required
              value={form.base_url || ''}
              placeholder={t('baseUrlPlaceholder')}
              onChange={(e) =>
                setForm((s) => ({ ...s, base_url: e.target.value }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apk-key">{t('apiKey')}</Label>
            <Input
              id="apk-key"
              type="password"
              required={!editing}
              value={form.api_key || ''}
              placeholder={
                editing ? t('apiKeyEditPlaceholder') : t('apiKeyPlaceholder')
              }
              onChange={(e) =>
                setForm((s) => ({ ...s, api_key: e.target.value }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apk-model">{t('model')}</Label>
            <Input
              id="apk-model"
              required
              value={form.model || ''}
              placeholder={t('modelPlaceholder')}
              onChange={(e) => setForm((s) => ({ ...s, model: e.target.value }))}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={save.isPending}
            >
              {tCommon('cancel')}
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {tCommon('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
