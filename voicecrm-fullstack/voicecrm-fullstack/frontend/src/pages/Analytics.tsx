import React, { useEffect, useState } from 'react';
import { BarChart3, Clock, PhoneCall, Repeat, Target, TrendingUp, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/primitives';
import { StatCard } from '@/components/ui/StatCard';
import { FilterDropdown } from '@/components/ui/SearchBar';
import { LoadingState } from '@/components/ui/States';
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
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [dateRange, setDateRange] = useState('Last 14 days');
  const [campaignFilter, setCampaignFilter] = useState('All');
  const [agentFilter, setAgentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsService.getAnalytics({ dateRange, campaignId: campaignFilter, agentId: agentFilter, status: statusFilter }),
      campaignService.listCampaigns(),
      agentService.listAgents(),
    ]).then(([a, c, ag]) => {
      setData(a);
      setCampaigns(c);
      setAgents(ag);
      setLoading(false);
    });
  }, [dateRange, campaignFilter, agentFilter, statusFilter]);

  if (loading || !data) return <LoadingState label="Crunching your analytics…" />;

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
            <CallsOverTimeChart data={data.callsOverTime} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Sentiment distribution</p>
          </CardHeader>
          <CardBody>
            <DistributionDonut data={data.sentimentDistribution} />
          </CardBody>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Intent distribution</p>
          </CardHeader>
          <CardBody>
            <SimpleBarChart data={data.intentDistribution} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Lead score distribution</p>
          </CardHeader>
          <CardBody>
            <SimpleBarChart data={data.leadScoreDistribution} />
          </CardBody>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Campaign performance</p>
          </CardHeader>
          <CardBody>
            <PerformanceBarChart data={data.campaignPerformance} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Agent performance</p>
          </CardHeader>
          <CardBody>
            <PerformanceBarChart data={data.agentPerformance} />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
