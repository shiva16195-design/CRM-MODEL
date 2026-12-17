import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Calendar, Check, ChevronLeft, ChevronRight, ClipboardList, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, Card, CardBody } from '@/components/ui/primitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/utils/cn';
import * as agentService from '@/services/agentService';
import * as customerService from '@/services/customerService';
import * as campaignService from '@/services/campaignService';
import type { AIAgent, Customer, LeadStatus } from '@/types';

const STEPS = ['Campaign Details', 'Select AI Agent', 'Select Customers', 'Calling Schedule', 'Review'];

export function CreateCampaign() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [creating, setCreating] = useState(false);

  // Step 1
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  // Step 2
  const [agentId, setAgentId] = useState('');
  // Step 3
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'All'>('All');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  // Step 4
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [maxConcurrent, setMaxConcurrent] = useState(10);

  useEffect(() => {
    let active = true;
    agentService.listAgents().then((items) => active && setAgents(items)).catch(() => active && setAgents([]));
    customerService.listCustomers().then((items) => active && setCustomers(items)).catch(() => active && setCustomers([]));
    return () => { active = false; };
  }, []);

  const filteredCustomers = customers.filter((c) => statusFilter === 'All' || c.status === statusFilter);
  const selectedAgent = agents.find((a) => a.id === agentId);

  function toggleCustomer(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function selectAllFiltered() {
    setSelectedIds(new Set(filteredCustomers.map((c) => c.id)));
  }

  const canProceed = [
    !!name.trim(),
    !!agentId,
    selectedIds.size > 0,
    !!startDate && !!startTime && !!endTime,
    true,
  ][step];

  async function handleCreate() {
    setCreating(true);
    try {
      const campaign = await campaignService.createCampaign({
        name,
        description,
        agentId,
        agentName: selectedAgent?.name ?? '',
        targetLeadIds: Array.from(selectedIds),
        targetLeadCount: selectedIds.size,
        schedule: { startDate, endDate: endDate || undefined, startTime, endTime, maxConcurrentCalls: maxConcurrent, timezone: 'Asia/Kolkata' },
      });
      navigate(`/campaigns/${campaign.id}`);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <PageHeader title="Create Campaign" breadcrumbs={[{ label: 'Campaigns', to: '/campaigns' }, { label: 'Create' }]} />

      {/* Stepper */}
      <div className="mb-6 flex items-center gap-1 overflow-x-auto pb-1 scrollbar-thin">
        {STEPS.map((label, i) => (
          <React.Fragment key={label}>
            <button
              onClick={() => i < step && setStep(i)}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium',
                i === step ? 'bg-signal-600 text-white' : i < step ? 'bg-signal-50 text-signal-700' : 'bg-ink-100 text-ink-400'
              )}
            >
              <span className={cn('flex h-4 w-4 items-center justify-center rounded-full text-[10px]', i === step ? 'bg-white/25' : i < step ? 'bg-signal-200' : 'bg-ink-200')}>
                {i < step ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              {label}
            </button>
            {i < STEPS.length - 1 && <div className="h-px w-4 shrink-0 bg-ink-200" />}
          </React.Fragment>
        ))}
      </div>

      <Card>
        <CardBody>
          {step === 0 && (
            <div className="max-w-lg space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-700">Campaign name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Product Renewal Campaign" className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-700">Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What is this campaign for?" className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400" />
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <p className="mb-3 text-sm text-ink-500">Choose the AI agent that will make these calls.</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {agents.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setAgentId(a.id)}
                    className={cn('flex items-start gap-3 rounded-xl border p-4 text-left', agentId === a.id ? 'border-signal-400 bg-signal-50' : 'border-ink-100 hover:bg-ink-50')}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-signal-600">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink-900">{a.name}</p>
                      <p className="text-xs text-ink-500">{a.type}</p>
                      <StatusBadge status={a.status} className="mt-1.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <p className="text-sm text-ink-500">Filter and select the customers to include.</p>
                <div className="ml-auto flex items-center gap-2">
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as LeadStatus | 'All')} className="rounded-lg border border-ink-200 px-2.5 py-1.5 text-xs">
                    <option>All</option>
                    <option>New</option>
                    <option>Contacted</option>
                    <option>Interested</option>
                    <option>Qualified</option>
                    <option>Follow-up</option>
                  </select>
                  <Button size="sm" variant="outline" onClick={selectAllFiltered}>
                    Select all filtered
                  </Button>
                </div>
              </div>
              <div className="max-h-80 overflow-y-auto rounded-xl border border-ink-100 scrollbar-thin">
                {filteredCustomers.map((c) => (
                  <label key={c.id} className="flex cursor-pointer items-center justify-between gap-3 border-b border-ink-50 px-4 py-2.5 last:border-0 hover:bg-ink-50">
                    <div className="flex items-center gap-3">
                      <input type="checkbox" checked={selectedIds.has(c.id)} onChange={() => toggleCustomer(c.id)} className="h-4 w-4 rounded border-ink-300 text-signal-600" />
                      <div>
                        <p className="text-sm text-ink-800">{c.name}</p>
                        <p className="text-xs text-ink-400">{c.company}</p>
                      </div>
                    </div>
                    <StatusBadge status={c.status} />
                  </label>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-ink-600">
                <Users className="h-4 w-4 text-signal-500" />
                <strong>{selectedIds.size}</strong> customers selected
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="max-w-lg space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink-700">Start date</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink-700">End date</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink-700">Calling hours — start</label>
                  <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink-700">Calling hours — end</label>
                  <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 flex items-center justify-between text-sm font-medium text-ink-700">
                  Maximum concurrent calls <span className="font-mono text-xs text-ink-400">{maxConcurrent}</span>
                </label>
                <input type="range" min={1} max={50} value={maxConcurrent} onChange={(e) => setMaxConcurrent(parseInt(e.target.value))} className="w-full accent-signal-600" />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="max-w-xl space-y-4">
              <ReviewRow icon={<ClipboardList className="h-4 w-4" />} label="Campaign" value={name || '—'} sub={description} />
              <ReviewRow icon={<Bot className="h-4 w-4" />} label="AI Agent" value={selectedAgent?.name ?? '—'} sub={selectedAgent?.type} />
              <ReviewRow icon={<Users className="h-4 w-4" />} label="Customers" value={`${selectedIds.size} selected`} />
              <ReviewRow
                icon={<Calendar className="h-4 w-4" />}
                label="Schedule"
                value={`${startDate}${endDate ? ` → ${endDate}` : ''}`}
                sub={`${startTime}–${endTime} · Max ${maxConcurrent} concurrent calls`}
              />
            </div>
          )}
        </CardBody>

        <div className="flex items-center justify-between border-t border-ink-100 px-5 py-4">
          <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} icon={<ChevronLeft className="h-4 w-4" />}>
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)} disabled={!canProceed}>
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleCreate} loading={creating} icon={<Check className="h-4 w-4" />}>
              Create Campaign
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

function ReviewRow({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-ink-50 p-3.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-signal-600">{icon}</div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-ink-400">{label}</p>
        <p className="text-sm font-medium text-ink-800">{value}</p>
        {sub && <p className="text-xs text-ink-500">{sub}</p>}
      </div>
    </div>
  );
}
