import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bot, Pause, Play, Square, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, Card, CardBody, CardHeader } from '@/components/ui/primitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingState, ErrorState } from '@/components/ui/States';
import { ConfirmDialog } from '@/components/ui/Modal';
import { formatDate, formatNumber, formatPercent } from '@/utils/format';
import * as campaignService from '@/services/campaignService';
import type { Campaign } from '@/types';

export function CampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'start' | 'pause' | 'stop' | null>(null);

  function load() {
    if (!id) return;
    setLoading(true);
    setError(false);
    campaignService
      .getCampaign(id)
      .then(setCampaign)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }

  useEffect(load, [id]);

  async function runAction(action: 'start' | 'pause' | 'stop') {
    if (!id) return;
    const fn = action === 'start' ? campaignService.startCampaign : action === 'pause' ? campaignService.pauseCampaign : campaignService.stopCampaign;
    const updated = await fn(id);
    setCampaign(updated);
  }

  if (loading) return <LoadingState label="Loading campaign…" />;
  if (error || !campaign) return <ErrorState title="Unable to load campaign details" onRetry={load} />;

  const progress = campaign.targetLeadCount ? Math.round((campaign.callsCompleted / campaign.targetLeadCount) * 100) : 0;

  return (
    <div>
      <PageHeader
        title={campaign.name}
        breadcrumbs={[{ label: 'Campaigns', to: '/campaigns' }, { label: campaign.name }]}
        description={campaign.description}
        actions={
          <>
            <StatusBadge status={campaign.status} />
            {campaign.status !== 'Running' && campaign.status !== 'Completed' && (
              <Button icon={<Play className="h-4 w-4" />} onClick={() => setConfirmAction('start')}>
                Start
              </Button>
            )}
            {campaign.status === 'Running' && (
              <Button variant="outline" icon={<Pause className="h-4 w-4" />} onClick={() => setConfirmAction('pause')}>
                Pause
              </Button>
            )}
            {campaign.status !== 'Completed' && (
              <Button variant="danger" icon={<Square className="h-4 w-4" />} onClick={() => setConfirmAction('stop')}>
                Stop
              </Button>
            )}
          </>
        }
      />

      <Card className="mb-5">
        <CardBody>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-ink-600">
              <Bot className="h-4 w-4 text-signal-500" /> {campaign.agentName}
            </span>
            <span className="font-mono text-ink-500">
              {formatNumber(campaign.callsCompleted)} / {formatNumber(campaign.targetLeadCount)} calls completed
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100">
            <div className="h-full rounded-full bg-signal-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-xs text-ink-400">
            Started {formatDate(campaign.schedule.startDate)} · {campaign.schedule.startTime}–{campaign.schedule.endTime} · Max {campaign.schedule.maxConcurrentCalls} concurrent calls
          </p>
        </CardBody>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-5">
        {[
          { label: 'Total Leads', value: formatNumber(campaign.targetLeadCount) },
          { label: 'Calls Completed', value: formatNumber(campaign.callsCompleted) },
          { label: 'Calls Remaining', value: formatNumber(campaign.callsRemaining) },
          { label: 'Interested', value: formatNumber(campaign.interested) },
          { label: 'Not Interested', value: formatNumber(campaign.notInterested) },
          { label: 'Follow-ups', value: formatNumber(campaign.followUps) },
          { label: 'Human Transfers', value: formatNumber(campaign.humanTransfers) },
          { label: 'Success Rate', value: formatPercent(campaign.successRate, 0) },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">{s.label}</p>
            <p className="mt-1 font-display text-xl font-semibold text-ink-900">{s.value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <p className="font-display text-sm font-semibold text-ink-900 flex items-center gap-1.5">
            <Users className="h-4 w-4 text-ink-400" /> Target Audience
          </p>
        </CardHeader>
        <CardBody>
          <p className="text-sm text-ink-500">
            This campaign targets <strong>{formatNumber(campaign.targetLeadCount)}</strong> customers. View them on the{' '}
            <button className="font-medium text-signal-600 hover:underline" onClick={() => navigate('/customers')}>
              Customers page
            </button>
            .
          </p>
        </CardBody>
      </Card>

      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => confirmAction && runAction(confirmAction)}
        title={confirmAction === 'start' ? 'Start this campaign?' : confirmAction === 'pause' ? 'Pause this campaign?' : 'Stop this campaign?'}
        description="Calling activity will update immediately across the platform."
        confirmLabel={confirmAction === 'stop' ? 'Stop campaign' : 'Confirm'}
        variant={confirmAction === 'stop' ? 'danger' : 'primary'}
      />
    </div>
  );
}
