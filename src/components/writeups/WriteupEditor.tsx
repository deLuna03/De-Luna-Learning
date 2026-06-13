import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Check, Loader2, X } from 'lucide-react';
import type { Writeup } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface WriteupDraft {
  title: string;
  content: string;
  tags: string[];
  commands_used: string[];
  tools_used: string[];
  concepts_learned: string[];
}

function TagInput({
  label,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState('');

  const add = () => {
    const v = input.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setInput('');
  };

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 rounded bg-bg-primary px-2 py-0.5 text-xs text-text-secondary"
          >
            {v}
            <button type="button" onClick={() => onChange(values.filter((x) => x !== v))}>
              <X className="h-3 w-3 hover:text-accent-red" />
            </button>
          </span>
        ))}
      </div>
      <Input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
        placeholder={placeholder}
        className="h-8 text-xs"
      />
    </div>
  );
}

export function WriteupEditor({
  writeup,
  onSave,
}: {
  writeup: Writeup;
  onSave: (draft: WriteupDraft) => Promise<void>;
}) {
  const [draft, setDraft] = useState<WriteupDraft>({
    title: writeup.title,
    content: writeup.content,
    tags: writeup.tags,
    commands_used: writeup.commands_used,
    tools_used: writeup.tools_used,
    concepts_learned: writeup.concepts_learned,
  });
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initial = useRef(true);

  const update = <K extends keyof WriteupDraft>(key: K, value: WriteupDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  // Autoguardado con debounce de 30 segundos.
  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setSaveState('saving');
      try {
        await onSave(draft);
        setSaveState('saved');
        setTimeout(() => setSaveState('idle'), 2000);
      } catch {
        setSaveState('idle');
      }
    }, 30_000);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const saveNow = async () => {
    if (timer.current) clearTimeout(timer.current);
    setSaveState('saving');
    try {
      await onSave(draft);
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2000);
    } catch {
      setSaveState('idle');
    }
  };

  const statusLabel = useMemo(() => {
    if (saveState === 'saving') return 'Guardando…';
    if (saveState === 'saved') return 'Guardado';
    return 'Autoguardado activo (30s)';
  }, [saveState]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Input
          value={draft.title}
          onChange={(e) => update('title', e.target.value)}
          onBlur={saveNow}
          className="text-lg font-semibold"
          placeholder="Título del write-up"
        />
        <span className="flex shrink-0 items-center gap-1.5 text-xs text-text-muted">
          {saveState === 'saving' && <Loader2 className="h-3 w-3 animate-spin" />}
          {saveState === 'saved' && <Check className="h-3 w-3 text-accent-green" />}
          {statusLabel}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Markdown</Label>
          <Textarea
            value={draft.content}
            onChange={(e) => update('content', e.target.value)}
            onBlur={saveNow}
            className="min-h-[400px] font-mono text-sm"
            placeholder={'# Reconocimiento\n\n```\nnmap -sC -sV 10.10.10.1\n```'}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Vista previa</Label>
          <div className="min-h-[400px] overflow-y-auto rounded-md border border-border bg-bg-primary p-4">
            <div className="prose-pw max-w-none">
              <ReactMarkdown>{draft.content || '*Nada que mostrar…*'}</ReactMarkdown>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TagInput
          label="Tags"
          values={draft.tags}
          onChange={(v) => update('tags', v)}
          placeholder="Escribe y Enter…"
        />
        <TagInput
          label="Herramientas usadas"
          values={draft.tools_used}
          onChange={(v) => update('tools_used', v)}
          placeholder="nmap, gobuster…"
        />
        <TagInput
          label="Comandos usados"
          values={draft.commands_used}
          onChange={(v) => update('commands_used', v)}
          placeholder="enum4linux -a IP…"
        />
        <TagInput
          label="Conceptos aprendidos"
          values={draft.concepts_learned}
          onChange={(v) => update('concepts_learned', v)}
          placeholder="SMB enumeration…"
        />
      </div>
    </div>
  );
}
