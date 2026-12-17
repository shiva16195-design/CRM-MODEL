import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Megaphone, Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/primitives';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/States';
import { CampaignCard } from '@/components/domain/EntityCards';
import { FilterDropdown, SearchBar } from '@/components/ui/SearchBar';
import * as campaignService from '@/services/campaignService';
import type { Campaign } from '@/types';

export function CampaignsList() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    campaignService
      .listCampaigns()
      .then((c) => active && setCampaigns(c))
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filtered = campaigns.filter(
    (c) => (statusFilter === 'All' || c.status === statusFilter) && c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Coordinate AI-powered outbound calling campaigns."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => navigate('/campaigns/new')}>
            Create Campaign
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBar value={search} onChange={setSearch} placeholder="Search campaigns…" className="w-64" />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          options={['All', 'Draft', 'Scheduled', 'Running', 'Paused', 'Completed']}
          onChange={setStatusFilter}
        />
        <span className="text-xs text-ink-400">{filtered.length} campaigns</span>
      </div>

      {loading ? (
        <LoadingState label="Loading campaigns…" />
      ) : error ? (
        <ErrorState title="Unable to load campaigns" description="The server did not return the campaign list." onRetry={() => window.location.reload()} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Megaphone className="h-5 w-5" />} title="No campaigns created yet" description="Create a campaign to start calling your leads with an AI agent." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <CampaignCard key={c.id} campaign={c} />
          ))}
        </div>
      )}
    </div>
  );
}
