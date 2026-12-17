import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Building2, Languages, Megaphone, PhoneCall, Target, TrendingUp, Users } from 'lucide-react';
import type { AIAgent, Campaign, Customer } from '@/types';
import { Button, Card } from '@/components/ui/primitives';
import { StatusBadge, LeadScorePill } from '@/components/ui/StatusBadge';
import { formatDate, formatNumber, formatPercent } from '@/utils/format';
import { Avatar } from '@/components/ui/primitives';

export function CustomerCard({ customer }: { customer: Customer }) {
  return (
    <Link to={`/customers/${customer.id}`}>
      <Card className="p-4 transition-shadow hover:shadow-popover">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar name={customer.name} />
            <div>
              <p className="font-display text-sm font-semibold text-ink-900">{customer.name}</p>
              <p className="flex items-center gap-1 text-xs text-ink-500">
                <Building2 className="h-3 w-3" /> {customer.company}
              </p>
            </div>
          </div>
          <LeadScorePill score={customer.leadScore} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <StatusBadge status={customer.status} />
          <StatusBadge status={customer.sentiment} />
        </div>
      </Card>
    </Link>
  );
}

export function AgentCard({
  agent,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
}: {
  agent: AIAgent;
  onView?: (agent: AIAgent) => void;
  onEdit?: (agent: AIAgent) => void;
  onToggleStatus?: (agent: AIAgent) => void;
  onDelete?: (agent: AIAgent) => void;
}) {
  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-signal-50 text-signal-600">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-ink-900">{agent.name}</p>
            <p className="text-xs text-ink-500">{agent.type}</p>
          </div>
        </div>
        <StatusBadge status={agent.status} />
      </div>
      <p className="mt-3 text-sm text-ink-600">{agent.description}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-ink-50 p-3">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-ink-400">Calls handled</p>
          <p className="font-display text-sm font-semibold text-ink-900">{formatNumber(agent.callsHandled)}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wide text-ink-400">Success rate</p>
          <p className="font-display text-sm font-semibold text-ink-900">{formatPercent(agent.successRate, 0)}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-ink-500">
        <span className="flex items-center gap-1">
          <Languages className="h-3.5 w-3.5" /> {agent.languages.join(', ') || 'No languages'}
        </span>
        <span>Created {formatDate(agent.createdAt)}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-ink-100 pt-3">
        <Button variant="outline" size="sm" onClick={() => onView?.(agent)}>View</Button>
        <Button variant="ghost" size="sm" onClick={() => onEdit?.(agent)}>Edit</Button>
        <Button variant="ghost" size="sm" onClick={() => onToggleStatus?.(agent)}>
          {agent.status === 'Active' ? 'Pause' : 'Activate'}
        </Button>
        <Button variant="ghost" size="sm" className="ml-auto text-danger-600" onClick={() => onDelete?.(agent)}>
          Delete
        </Button>
      </div>
    </Card>
  );
}

export function CampaignCard({ campaign }: { campaign: Campaign }) {
  const progress = campaign.targetLeadCount ? Math.round((campaign.callsCompleted / campaign.targetLeadCount) * 100) : 0;
  return (
    <Link to={`/campaigns/${campaign.id}`}>
      <Card className="p-5 transition-shadow hover:shadow-popover">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-info-50 text-info-600">
              <Megaphone className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-ink-900">{campaign.name}</p>
              <p className="flex items-center gap-1 text-xs text-ink-500">
                <Bot className="h-3 w-3" /> {campaign.agentName}
              </p>
            </div>
          </div>
          <StatusBadge status={campaign.status} />
        </div>
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs text-ink-500">
            <span>
              {formatNumber(campaign.callsCompleted)} / {formatNumber(campaign.targetLeadCount)} calls
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
            <div className="h-full rounded-full bg-signal-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-ink-50 py-2">
            <p className="font-display font-semibold text-ink-900">{formatNumber(campaign.targetLeadCount)}</p>
            <p className="flex items-center justify-center gap-1 text-ink-400">
              <Users className="h-3 w-3" /> Leads
            </p>
          </div>
          <div className="rounded-lg bg-ink-50 py-2">
            <p className="font-display font-semibold text-ink-900">{formatPercent(campaign.successRate, 0)}</p>
            <p className="flex items-center justify-center gap-1 text-ink-400">
              <TrendingUp className="h-3 w-3" /> Success
            </p>
          </div>
          <div className="rounded-lg bg-ink-50 py-2">
            <p className="font-display font-semibold text-ink-900">{formatNumber(campaign.followUps)}</p>
            <p className="flex items-center justify-center gap-1 text-ink-400">
              <Target className="h-3 w-3" /> Follow-ups
            </p>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function RecentCallRow({ customerName, agentName, status, when }: { customerName: string; agentName: string; status: string; when: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink-50 py-3 last:border-0">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-100 text-ink-500">
          <PhoneCall className="h-3.5 w-3.5" />
        </div>
        <div>
          <p className="text-sm font-medium text-ink-800">{customerName}</p>
          <p className="text-xs text-ink-400">{agentName}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <StatusBadge status={status} />
        <span className="text-xs text-ink-400">{when}</span>
      </div>
    </div>
  );
}
