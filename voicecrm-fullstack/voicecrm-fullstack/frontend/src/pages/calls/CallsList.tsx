import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/primitives';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchBar';
import { Pagination } from '@/components/ui/primitives';
import { formatDateTime, formatDuration } from '@/utils/format';
import * as callService from '@/services/callService';
import type { Call } from '@/types';

const STATUS_OPTIONS = ['All', 'Completed', 'Failed', 'No Answer', 'Busy', 'Transferred', 'In Progress'];
const INTENT_OPTIONS = ['All', 'Interested', 'Not Interested', 'Pricing', 'Support', 'Callback', 'Appointment', 'Unknown'];
const SENTIMENT_OPTIONS = ['All', 'Positive', 'Neutral', 'Negative'];

const PAGE_SIZE = 10;

export function CallsList() {
  const navigate = useNavigate();
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [intent, setIntent] = useState('All');
  const [sentiment, setSentiment] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    let active = true;
    callService
      .listCalls({ search, status, intent, sentiment })
      .then((res) => {
        if (!active) return;
        setCalls(res);
        setError(false);
        setPage(1);
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [search, status, intent, sentiment]);

  const pageCount = Math.max(1, Math.ceil(calls.length / PAGE_SIZE));
  const pageRows = useMemo(() => calls.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [calls, page]);

  const columns: Column<Call>[] = [
    { key: 'customer', header: 'Customer', render: (c) => <span className="font-medium text-ink-800">{c.customerName}</span> },
    { key: 'agent', header: 'AI Agent', render: (c) => c.agentName },
    { key: 'campaign', header: 'Campaign', render: (c) => c.campaignName ?? '—' },
    { key: 'date', header: 'Date', render: (c) => formatDateTime(c.date) },
    { key: 'duration', header: 'Duration', render: (c) => <span className="font-mono text-xs">{formatDuration(c.durationSec)}</span> },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.status} /> },
    { key: 'intent', header: 'Intent', render: (c) => <StatusBadge status={c.intent} /> },
    { key: 'sentiment', header: 'Sentiment', render: (c) => <StatusBadge status={c.sentiment} /> },
  ];

  return (
    <div>
      <PageHeader title="Calls" description="Every AI voice call, with outcomes and sentiment at a glance." />

      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-ink-100 px-5 py-3.5">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by customer or agent…" className="w-full max-w-xs" />
          <FilterDropdown label="Status" value={status} options={STATUS_OPTIONS} onChange={setStatus} />
          <FilterDropdown label="Intent" value={intent} options={INTENT_OPTIONS} onChange={setIntent} />
          <FilterDropdown label="Sentiment" value={sentiment} options={SENTIMENT_OPTIONS} onChange={setSentiment} />
        </div>
        <DataTable
          columns={columns}
          rows={pageRows}
          rowKey={(c) => c.id}
          isLoading={loading}
          error={error}
          emptyTitle="No calls found"
          emptyDescription="Try adjusting your filters or search terms."
          onRowClick={(c) => navigate(`/calls/${c.id}`)}
        />
        <Pagination page={page} pageCount={pageCount} onChange={setPage} />
      </Card>
    </div>
  );
}
