import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Check, RotateCcw, X } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/ui/primitives';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/primitives';
import { formatDateTime } from '@/utils/format';
import * as followUpService from '@/services/followUpService';
import type { FollowUp } from '@/types';

function isSameDay(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

export function FollowUps() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  function reload() {
    setLoading(true);
    setError(false);
    followUpService
      .listFollowUps()
      .then((res) => {
        setFollowUps(res);
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    reload();
  }, []);

  const dueToday = followUps.filter((f) => (f.status === 'Due' || f.status === 'Upcoming') && isSameDay(f.date));
  const upcoming = followUps.filter((f) => f.status === 'Upcoming' && !isSameDay(f.date));
  const completed = followUps.filter((f) => f.status === 'Completed' || f.status === 'Cancelled');

  async function markCompleted(id: string) {
    await followUpService.updateFollowUpStatus(id, 'Completed');
    reload();
  }
  async function cancel(id: string) {
    await followUpService.updateFollowUpStatus(id, 'Cancelled');
    reload();
  }
  async function reschedule(id: string) {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    await followUpService.rescheduleFollowUp(id, d.toISOString());
    reload();
  }

  function columns(showActions: boolean): Column<FollowUp>[] {
    const base: Column<FollowUp>[] = [
      {
        key: 'customer',
        header: 'Customer',
        render: (f) => (
          <Link to={`/customers/${f.customerId}`} className="font-medium text-ink-800 hover:text-signal-600">
            {f.customerName}
          </Link>
        ),
      },
      { key: 'reason', header: 'Reason', render: (f) => f.reason },
      { key: 'date', header: 'Date', render: (f) => formatDateTime(f.date) },
      { key: 'assigned', header: 'Assigned To', render: (f) => f.assignedTo },
      { key: 'status', header: 'Status', render: (f) => <StatusBadge status={f.status} /> },
    ];
    if (showActions) {
      base.push({
        key: 'actions',
        header: '',
        headerClassName: 'text-right',
        className: 'text-right',
        render: (f) => (
          <div className="flex justify-end gap-1.5">
            <Button variant="ghost" size="sm" onClick={() => reschedule(f.id)} icon={<RotateCcw className="h-3.5 w-3.5" />}>
              Reschedule
            </Button>
            <Button variant="ghost" size="sm" onClick={() => markCompleted(f.id)} icon={<Check className="h-3.5 w-3.5" />}>
              Complete
            </Button>
            <Button variant="ghost" size="sm" onClick={() => cancel(f.id)} icon={<X className="h-3.5 w-3.5" />}>
              Cancel
            </Button>
          </div>
        ),
      });
    }
    return base;
  }

  return (
    <div>
      <PageHeader title="Follow-ups" description="Keep every promised callback and next step on track." />

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <p className="flex items-center gap-2 font-display text-sm font-semibold text-ink-800">
              <CalendarClock className="h-4 w-4 text-danger-500" /> Due Today
            </p>
            <span className="text-xs text-ink-400">{dueToday.length} follow-ups</span>
          </CardHeader>
          <DataTable columns={columns(true)} rows={dueToday} rowKey={(f) => f.id} isLoading={loading} error={error} emptyTitle="Nothing due today" />
        </Card>

        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Upcoming</p>
            <span className="text-xs text-ink-400">{upcoming.length} follow-ups</span>
          </CardHeader>
          <DataTable columns={columns(true)} rows={upcoming} rowKey={(f) => f.id} isLoading={loading} error={error} emptyTitle="No upcoming follow-ups" />
        </Card>

        <Card>
          <CardHeader>
            <p className="font-display text-sm font-semibold text-ink-800">Completed</p>
            <span className="text-xs text-ink-400">{completed.length} follow-ups</span>
          </CardHeader>
          <DataTable columns={columns(false)} rows={completed} rowKey={(f) => f.id} isLoading={loading} error={error} emptyTitle="No completed follow-ups yet" />
        </Card>
      </div>
    </div>
  );
}
