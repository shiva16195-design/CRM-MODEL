import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Check, Globe2, Mic2, ShieldCheck, Sparkles, Target, Type } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, Card, CardBody, CardHeader } from '@/components/ui/primitives';
import { cn } from '@/utils/cn';
import * as agentService from '@/services/agentService';
import type { AgentLanguage, AgentPermission, AgentTone, AgentType } from '@/types';

const AGENT_TYPES: AgentType[] = ['Sales Agent', 'Customer Support Agent', 'Payment Reminder Agent', 'Appointment Agent', 'Feedback Agent'];
const TONES: AgentTone[] = ['Friendly', 'Professional', 'Helpful', 'Concise'];
const LANGUAGES: AgentLanguage[] = ['English', 'Tamil', 'Hindi', 'Telugu', 'Malayalam', 'Kannada'];
const DEFAULT_RULES = [
  'Do not make false claims',
  'Do not disclose internal information',
  'Do not offer unauthorized discounts',
  'Transfer complex issues to a human',
  'Respect customer requests to stop calling',
];
const PERMISSIONS: AgentPermission[] = [
  'Read customer information',
  'Update CRM',
  'Create notes',
  'Create tasks',
  'Schedule meetings',
  'Schedule follow-ups',
  'Transfer to human',
];

function Section({ icon, letter, title, description, children }: { icon: React.ReactNode; letter: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="items-start">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-signal-50 text-signal-600">{icon}</div>
          <div>
            <p className="font-display text-sm font-semibold text-ink-900">
              {letter}. {title}
            </p>
            <p className="text-xs text-ink-500">{description}</p>
          </div>
        </div>
      </CardHeader>
      <CardBody className="space-y-4">{children}</CardBody>
    </Card>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-ink-100 px-3 py-2.5 text-sm text-ink-700 hover:bg-ink-50">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded border-ink-300 text-signal-600" />
      {label}
    </label>
  );
}

export function CreateAgent() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [type, setType] = useState<AgentType>('Sales Agent');
  const [description, setDescription] = useState('');
  const [goal, setGoal] = useState('');
  const [tone, setTone] = useState<AgentTone>('Friendly');
  const [customInstructions, setCustomInstructions] = useState('');
  const [rules, setRules] = useState<string[]>(DEFAULT_RULES);
  const [knowledgeBase, setKnowledgeBase] = useState('');
  const [languages, setLanguages] = useState<AgentLanguage[]>(['English']);
  const [permissions, setPermissions] = useState<AgentPermission[]>(['Read customer information', 'Create notes']);
  const [voiceProvider, setVoiceProvider] = useState('Provider A (placeholder)');
  const [voice, setVoice] = useState('Aditi — Warm Female');
  const [speed, setSpeed] = useState(1.0);
  const [saving, setSaving] = useState(false);

  function toggleLanguage(lang: AgentLanguage) {
    setLanguages((prev) => (prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]));
  }
  function togglePermission(p: AgentPermission) {
    setPermissions((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  }
  function toggleRule(rule: string) {
    setRules((prev) => (prev.includes(rule) ? prev.filter((r) => r !== rule) : [...prev, rule]));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await agentService.createAgent({
        name: name || 'Untitled Agent',
        type,
        description,
        goal,
        status: 'Draft',
        tone,
        customInstructions,
        conversationRules: rules,
        knowledgeBase,
        languages,
        permissions,
        voiceSettings: { provider: voiceProvider, voice, language: languages[0] ?? 'English', speed, tone },
      });
      navigate('/agents');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Create AI Agent"
        breadcrumbs={[{ label: 'AI Agents', to: '/agents' }, { label: 'Create' }]}
        description="Configure a new voice AI persona. You can fine-tune every setting later."
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/agents')}>
              Cancel
            </Button>
            <Button icon={<Check className="h-4 w-4" />} onClick={handleSave} loading={saving}>
              Save Agent
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Section icon={<Bot className="h-4 w-4" />} letter="A" title="Basic Information" description="Name and describe this agent.">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Agent name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ava — Sales Qualifier" className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Agent type</label>
              <div className="flex flex-wrap gap-2">
                {AGENT_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setType(t)}
                    className={cn('rounded-lg border px-3 py-1.5 text-xs font-medium', type === t ? 'border-signal-400 bg-signal-50 text-signal-700' : 'border-ink-200 text-ink-600 hover:bg-ink-50')}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="What does this agent do?" className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400" />
            </div>
          </Section>

          <Section icon={<Target className="h-4 w-4" />} letter="B" title="Agent Goal" description="The single outcome this agent is optimizing for.">
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows={2}
              placeholder="e.g. Qualify leads and schedule product demos."
              className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400"
            />
          </Section>

          <Section icon={<Sparkles className="h-4 w-4" />} letter="C" title="Personality / Behavior" description="Set the tone and add custom instructions.">
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={cn('rounded-lg border px-3 py-1.5 text-xs font-medium', tone === t ? 'border-signal-400 bg-signal-50 text-signal-700' : 'border-ink-200 text-ink-600 hover:bg-ink-50')}
                >
                  {t}
                </button>
              ))}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Custom instructions</label>
              <textarea
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                rows={2}
                placeholder="Any additional behavior instructions…"
                className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400"
              />
            </div>
          </Section>

          <Section icon={<ShieldCheck className="h-4 w-4" />} letter="D" title="Conversation Rules" description="Guardrails the agent must always follow.">
            <div className="space-y-2">
              {DEFAULT_RULES.map((rule) => (
                <Toggle key={rule} label={rule} checked={rules.includes(rule)} onChange={() => toggleRule(rule)} />
              ))}
            </div>
          </Section>

          <Section icon={<Type className="h-4 w-4" />} letter="E" title="Company / Product Knowledge" description="Give the agent facts to ground its answers in.">
            <textarea
              value={knowledgeBase}
              onChange={(e) => setKnowledgeBase(e.target.value)}
              rows={4}
              placeholder="Paste pricing, plans, policies, or FAQs the agent should know…"
              className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400"
            />
            <p className="text-xs text-ink-400">You'll be able to upload knowledge documents once the backend is connected.</p>
          </Section>

          <Section icon={<Globe2 className="h-4 w-4" />} letter="F" title="Language" description="Select every language this agent should support.">
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  onClick={() => toggleLanguage(lang)}
                  className={cn('rounded-lg border px-3 py-1.5 text-xs font-medium', languages.includes(lang) ? 'border-signal-400 bg-signal-50 text-signal-700' : 'border-ink-200 text-ink-600 hover:bg-ink-50')}
                >
                  {lang}
                </button>
              ))}
            </div>
          </Section>

          <Section icon={<ShieldCheck className="h-4 w-4" />} letter="G" title="Tools / Permissions" description="What this agent is allowed to do during and after a call.">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PERMISSIONS.map((p) => (
                <Toggle key={p} label={p} checked={permissions.includes(p)} onChange={() => togglePermission(p)} />
              ))}
            </div>
          </Section>

          <Section icon={<Mic2 className="h-4 w-4" />} letter="H" title="Voice Settings" description="Mock voice configuration — no live provider is connected yet.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-700">Voice provider</label>
                <select value={voiceProvider} onChange={(e) => setVoiceProvider(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400">
                  <option>Provider A (placeholder)</option>
                  <option>Provider B (placeholder)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-700">Voice</label>
                <select value={voice} onChange={(e) => setVoice(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400">
                  <option>Aditi — Warm Female</option>
                  <option>Rohan — Calm Male</option>
                  <option>Meera — Neutral Female</option>
                  <option>Arjun — Brisk Male</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 flex items-center justify-between text-sm font-medium text-ink-700">
                  Speaking speed <span className="font-mono text-xs text-ink-400">{speed.toFixed(2)}x</span>
                </label>
                <input type="range" min={0.5} max={2} step={0.05} value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))} className="w-full accent-signal-600" />
              </div>
            </div>
          </Section>
        </div>

        {/* Live preview sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <p className="font-display text-sm font-semibold text-ink-900">Preview</p>
            </CardHeader>
            <CardBody className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-signal-50 text-signal-600">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-ink-900">{name || 'Untitled Agent'}</p>
                  <p className="text-xs text-ink-500">{type}</p>
                </div>
              </div>
              <p className="text-sm text-ink-600">{goal || 'No goal set yet.'}</p>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] text-ink-500">{tone}</span>
                {languages.map((l) => (
                  <span key={l} className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] text-ink-500">
                    {l}
                  </span>
                ))}
              </div>
              <div className="rounded-lg bg-ink-50 p-3 text-xs text-ink-500">
                <p className="mb-1 font-medium text-ink-600">Permissions granted</p>
                {permissions.length === 0 ? <p>None yet</p> : permissions.map((p) => <p key={p}>• {p}</p>)}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
