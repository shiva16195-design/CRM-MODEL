import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/primitives';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/States';
import { AgentCard } from '@/components/domain/EntityCards';
import { FilterDropdown } from '@/components/ui/SearchBar';
import * as agentService from '@/services/agentService';
import type { AIAgent } from '@/types';

export function AgentsList() {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    agentService
      .listAgents()
      .then((a) => active && setAgents(a))
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filtered = agents.filter((a) => statusFilter === 'All' || a.status === statusFilter);

  return (
    <div>
      <PageHeader
        title="AI Agents"
        description="Configure the AI voice personas that make calls on your behalf."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => navigate('/agents/new')}>
            Create AI Agent
          </Button>
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <FilterDropdown label="Status" value={statusFilter} options={['All', 'Active', 'Paused', 'Draft']} onChange={setStatusFilter} />
        <span className="text-xs text-ink-400">{filtered.length} agents</span>
      </div>

      {loading ? (
        <LoadingState label="Loading agents…" />
      ) : error ? (
        <ErrorState title="Unable to load AI agents" description="The server did not return the agent list." onRetry={() => window.location.reload()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Bot className="h-5 w-5" />}
          title="No AI agents yet"
          description="Create your first AI agent to start making automated voice calls."
          action={
            <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => navigate('/agents/new')}>
              Create AI Agent
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}
    </div>
  );
}
