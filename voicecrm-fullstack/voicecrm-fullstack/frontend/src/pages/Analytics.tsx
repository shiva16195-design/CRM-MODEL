import React, { useEffect, useState } from 'react';
import { BarChart3, Clock, PhoneCall, Repeat, Target, TrendingUp, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/primitives';
import { StatCard } from '@/components/ui/StatCard';
import { FilterDropdown } from '@/components/ui/SearchBar';
import { EmptyState } from '@/components/ui/States';
import {
  CallsOverTimeChart,
  DistributionDonut,
  PerformanceBarChart,
  SimpleBarChart,
} from '@/components/domain/AnalyticsCharts';
import { formatDuration, formatNumber, formatPercent } from '@/utils/format';
import * as analyticsService from '@/services/analyticsService';
import * as campaignService from '@/services/campaignService';
import * as agentService from '@/services/agentService';
import type { AIAgent, AnalyticsData, Campaign } from '@/types';

const DATE_RANGES = ['Last 7 days', 'Last 14 days', 'Last 30 days', 'Last 90 days'];
const CALL_STATUSES = ['All', 'Completed', 'Failed', 'No Answer', 'Busy', 'Transferred'];

export function Analytics() {
  const [data, setData] = useState<AnalyticsData>({
    totalCalls: 0,
    successfulCalls: 0,
    interestedLeads: 0,
    conversionRate: 0,
    avgCallDurationSec: 0,
    humanTransferRate: 0,
    followUpRate: 0,
    callsOverTime: [],
    intentDistribution: [],
    sentimentDistribution: [],
    campaignPerformance: [],
    agentPerformance: [],
    leadScoreDistribution: [],
  });
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [dateRange, setDateRange] = useState('Last 14 days');
  const [campaignFilter, setCampaignFilter] = useState('All');
  const [agentFilter, setAgentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      analyticsService.getAnalytics({ dateRange, campaignId: campaignFilter, agentId: agentFilter, status: statusFilter }),
      campaignService.listCampaigns(),
      agentService.listAgents(),
    ]).then((results) => {
      if (!active) return;
      if (results[0].status === 'fulfilled') setData(results[0].value);
      if (results[1].status === 'fulfilled') setCampaigns(results[1].value);
      if (results[2].status === 'fulfilled') setAgents(results[2].value);
    });
    return () => { active = false; };
  }, [dateRange, campaignFilter, agentFilter, statusFilter]);

  return (
    <div>
      <PageHeader title="Analytics" description="Performance across every campaign, agent, and conversation." />

      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-2 px-5 py-3.5">
          <span className="mr-1 text-xs font-medium text-ink-500">Filters:</span>
          <FilterDropdown label="Date range" value={dateRange} options={DATE_RANGES} onChange={setDateRange} />
          <FilterDropdown label="Campaign" value={campaignFilter} options={['All', ...campaigns.map((c) => c.name)]} onChange={setCampaignFilter} />
          <FilterDropdown label="Agent" value={agentFilter} options={['All', ...agents.map((a) => a.name)]} onChange={setAgentFilter} />
          <FilterDropdown label="Call status" value={statusFilter} options={CALL_STATUSES} onChange={setStatusFilter} />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Calls" value={formatNumber(data.totalCalls)} icon={<PhoneCall className="h-4 w-4" />} />
        <StatCard label="Successful Calls" value={formatNumber(data.successfulCalls)} icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label="Interested Leads" value={formatNumber(data.interestedLeads)} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Conversion Rate" value={formatPercent(data.conversionRate)} icon={<Target className="h-4 w-4" />} />
        <StatCard label="Avg. Call Duration" value={formatDuration(data.avgCallDurationSec)} icon={<Clock className="h-4 w-4" />} />
        <StatCard label="Human Transfer Rate" value={formatPercent(data.humanTransferRate)} icon={<Repeat className="h-4 w-4" />} />
        <StatCard label="Follow-up Rate" value={formatPercent(data.followUpRate)} icon={<BarChart3 className="h-4 w-4" />} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Calls over time</p>
          </CardHeader>
          <CardBody>
            {data.callsOverTime.length > 0 ? (
              <CallsOverTimeChart data={data.callsOverTime} />
            ) : (
              <EmptyState title="No call activity" description="Call trends will appear when activity is recorded." />
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Sentiment distribution</p>
          </CardHeader>
          <CardBody>
            {data.sentimentDistribution.length > 0 ? (
              <DistributionDonut data={data.sentimentDistribution} />
            ) : (
              <EmptyState title="No sentiment data" description="Sentiment insights will appear after calls are recorded." />
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Intent distribution</p>
          </CardHeader>
          <CardBody>
            {data.intentDistribution.length > 0 ? (
              <SimpleBarChart data={data.intentDistribution} />
            ) : (
              <EmptyState title="No intent data" description="Lead intent insights will appear after calls are recorded." />
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Lead score distribution</p>
          </CardHeader>
          <CardBody>
            {data.leadScoreDistribution.length > 0 ? (
              <SimpleBarChart data={data.leadScoreDistribution} />
            ) : (
              <EmptyState title="No lead scores" description="Lead score distribution will appear when leads are scored." />
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Campaign performance</p>
          </CardHeader>
          <CardBody>
            {data.campaignPerformance.length > 0 ? (
              <PerformanceBarChart data={data.campaignPerformance} />
            ) : (
              <EmptyState title="No campaign performance" description="Campaign metrics will appear after campaigns run." />
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Agent performance</p>
          </CardHeader>
          <CardBody>
            {data.agentPerformance.length > 0 ? (
              <PerformanceBarChart data={data.agentPerformance} />
            ) : (
              <EmptyState title="No agent performance" description="Agent metrics will appear after calls are handled." />
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
