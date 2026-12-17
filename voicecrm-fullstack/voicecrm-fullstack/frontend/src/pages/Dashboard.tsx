import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, PhoneCall, TrendingUp, UserCheck, Users, UserPlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardBody, CardHeader, Button } from '@/components/ui/primitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CallsOverTimeChart, DistributionDonut, SimpleBarChart } from '@/components/domain/AnalyticsCharts';
import { RecentCallRow } from '@/components/domain/EntityCards';
import { EmptyState } from '@/components/ui/States';
import { useAuth } from '@/hooks/useAuth';
import { formatNumber, formatRelativeTime } from '@/utils/format';
import * as analyticsService from '@/services/analyticsService';
import * as campaignService from '@/services/campaignService';
import * as callService from '@/services/callService';
import * as customerService from '@/services/customerService';
import * as followUpService from '@/services/followUpService';
import type { AnalyticsData, Call, Campaign } from '@/types';

export function Dashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData>({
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
  const [recentCalls, setRecentCalls] = useState<Call[]>([]);
  const [customers, setCustomers] = useState<{ status: string }[]>([]);
  const [followUpsDue, setFollowUpsDue] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      analyticsService.getAnalytics(),
      campaignService.listCampaigns(),
      callService.listRecentCalls(6),
      customerService.listCustomers(),
      followUpService.listFollowUps(),
    ]).then((results) => {
      if (!active) return;

      if (results[0].status === 'fulfilled') setAnalytics(results[0].value);
      if (results[1].status === 'fulfilled') {
        setCampaigns(results[1].value.filter((camp) => camp.status === 'Running' || camp.status === 'Scheduled').slice(0, 4));
      }
      if (results[2].status === 'fulfilled') setRecentCalls(results[2].value);
      if (results[3].status === 'fulfilled') setCustomers(results[3].value);
      if (results[4].status === 'fulfilled') {
        const due = results[4].value.filter((item) => item.status === 'Due' || item.status === 'Upcoming').length;
        setFollowUpsDue(due);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const activeLeads = customers.filter((customer) => customer.status !== 'Converted' && customer.status !== 'Not Interested').length;
  const callsToday = recentCalls.filter((call) => {
    const callDate = new Date(call.date);
    const today = new Date();
    return callDate.toDateString() === today.toDateString();
  }).length;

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
        <StatCard label="Total Customers" value={formatNumber(customers.length)} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Active Leads" value={formatNumber(activeLeads)} icon={<UserCheck className="h-4 w-4" />} />
        <StatCard label="Calls Today" value={formatNumber(callsToday)} icon={<PhoneCall className="h-4 w-4" />} />
        <StatCard label="Successful Calls" value={formatNumber(analytics.successfulCalls)} icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label="Interested Leads" value={formatNumber(analytics.interestedLeads)} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Follow-ups Due" value={formatNumber(followUpsDue)} icon={<CalendarClock className="h-4 w-4" />} />
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Calls over time</p>
            <span className="text-xs text-ink-400">Last 14 days</span>
          </CardHeader>
          <CardBody>
            {analytics.callsOverTime.length > 0 ? (
              <CallsOverTimeChart data={analytics.callsOverTime} />
            ) : (
              <EmptyState title="No call activity yet" description="Call activity and trends will appear here." />
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Call outcome</p>
          </CardHeader>
          <CardBody>
            {analytics.sentimentDistribution.length > 0 ? (
              <>
                <DistributionDonut data={analytics.sentimentDistribution} />
                <div className="mt-2 flex justify-center gap-4 text-xs">
                  {analytics.sentimentDistribution.map((d) => (
                    <span key={d.label} className="text-ink-500">
                      {d.label} <span className="font-semibold text-ink-800">{d.value}%</span>
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState title="No call outcomes" description="Completed call outcomes will appear here." />
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Lead intent distribution</p>
          </CardHeader>
          <CardBody>
            {analytics.intentDistribution.length > 0 ? (
              <SimpleBarChart data={analytics.intentDistribution} />
            ) : (
              <EmptyState title="No lead intent data" description="Customer intent data will appear after calls are recorded." />
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Sentiment distribution</p>
          </CardHeader>
          <CardBody>
            {analytics.sentimentDistribution.length > 0 ? (
              <SimpleBarChart data={analytics.sentimentDistribution} />
            ) : (
              <EmptyState title="No sentiment data" description="Sentiment insights will appear after calls are recorded." />
            )}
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
              {campaigns.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      title="No active campaigns"
                      description="Create a campaign to start organizing your outreach."
                      action={
                        <Link to="/campaigns/new">
                          <Button size="sm">Create Campaign</Button>
                        </Link>
                      }
                    />
                  </td>
                </tr>
              )}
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
          {recentCalls.length === 0 && (
            <EmptyState
              title="No recent calls"
              description="Recent call activity will appear here once calls are recorded."
            />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
