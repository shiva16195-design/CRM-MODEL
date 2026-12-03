import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, PhoneCall, TrendingUp, UserCheck, Users, UserPlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardBody, CardHeader, Button } from '@/components/ui/primitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CallsOverTimeChart, DistributionDonut, SimpleBarChart } from '@/components/domain/AnalyticsCharts';
import { RecentCallRow } from '@/components/domain/EntityCards';
import { LoadingState } from '@/components/ui/States';
import { useAuth } from '@/hooks/useAuth';
import { formatNumber, formatRelativeTime } from '@/utils/format';
import * as analyticsService from '@/services/analyticsService';
import * as campaignService from '@/services/campaignService';
import * as callService from '@/services/callService';
import type { AnalyticsData, Call, Campaign } from '@/types';

export function Dashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [recentCalls, setRecentCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsService.getAnalytics(), campaignService.listCampaigns(), callService.listRecentCalls(6)]).then(
      ([a, c, calls]) => {
        setAnalytics(a);
        setCampaigns(c.filter((camp) => camp.status === 'Running' || camp.status === 'Scheduled').slice(0, 4));
        setRecentCalls(calls);
        setLoading(false);
      }
    );
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (loading || !analytics) return <LoadingState label="Loading your dashboard…" />;

  return (
    <div>
      <PageHeader
        title={`${greeting}, ${user?.fullName?.split(' ')[0] ?? 'there'}`}
        description="Here's what's happening with your voice campaigns today."
        actions={
          <Link to="/campaigns/new">
            <Button icon={<UserPlus className="h-4 w-4" />}>Create Campaign</Button>
          </Link>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Customers" value={formatNumber(12480)} trend={12.4} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Active Leads" value={formatNumber(3240)} trend={5.1} icon={<UserCheck className="h-4 w-4" />} />
        <StatCard label="Calls Today" value={formatNumber(842)} trend={8.2} icon={<PhoneCall className="h-4 w-4" />} />
        <StatCard label="Successful Calls" value={formatNumber(586)} trend={6.7} icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label="Interested Leads" value={formatNumber(186)} trend={-2.3} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Follow-ups Due" value={formatNumber(42)} trend={3.4} icon={<CalendarClock className="h-4 w-4" />} />
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Calls over time</p>
            <span className="text-xs text-ink-400">Last 14 days</span>
          </CardHeader>
          <CardBody>
            <CallsOverTimeChart data={analytics.callsOverTime} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Call outcome</p>
          </CardHeader>
          <CardBody>
            <DistributionDonut data={analytics.sentimentDistribution} />
            <div className="mt-2 flex justify-center gap-4 text-xs">
              {analytics.sentimentDistribution.map((d) => (
                <span key={d.label} className="text-ink-500">
                  {d.label} <span className="font-semibold text-ink-800">{d.value}%</span>
                </span>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Lead intent distribution</p>
          </CardHeader>
          <CardBody>
            <SimpleBarChart data={analytics.intentDistribution} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Sentiment distribution</p>
          </CardHeader>
          <CardBody>
            <SimpleBarChart data={analytics.sentimentDistribution} />
          </CardBody>
        </Card>
      </div>

      {/* Active campaigns */}
      <Card className="mt-4">
        <CardHeader>
          <p className="font-display text-sm font-semibold text-ink-800">Active Campaigns</p>
          <Link to="/campaigns" className="text-xs font-medium text-signal-600 hover:underline">
            View all
          </Link>
        </CardHeader>
        <div className="w-full overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink-100">
                {['Campaign', 'Status', 'Leads', 'Calls', 'Success Rate', 'Created', ''].map((h) => (
                  <th key={h} className="whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                  <td className="px-5 py-3.5 font-medium text-ink-800">{c.name}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-5 py-3.5 text-ink-600">{formatNumber(c.targetLeadCount)}</td>
                  <td className="px-5 py-3.5 text-ink-600">{formatNumber(c.callsCompleted)}</td>
                  <td className="px-5 py-3.5 text-ink-600">{c.successRate}%</td>
                  <td className="px-5 py-3.5 text-ink-500">{formatRelativeTime(c.createdAt)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <Link to={`/campaigns/${c.id}`} className="text-xs font-medium text-signal-600 hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recent calls */}
      <Card className="mt-4">
        <CardHeader>
          <p className="font-display text-sm font-semibold text-ink-800">Recent Calls</p>
          <Link to="/calls" className="text-xs font-medium text-signal-600 hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardBody>
          {recentCalls.map((c) => (
            <RecentCallRow key={c.id} customerName={c.customerName} agentName={c.agentName} status={c.status} when={formatRelativeTime(c.date)} />
          ))}
        </CardBody>
      </Card>
    </div>
  );
}
