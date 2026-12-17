import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Plus, RefreshCcw } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/primitives';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/States';
import { AgentCard } from '@/components/domain/EntityCards';
import { FilterDropdown } from '@/components/ui/SearchBar';
import { Modal } from '@/components/ui/Modal';
import * as agentService from '@/services/agentService';
import * as customerService from '@/services/customerService';
import type { AIAgent } from '@/types';

export function AgentsList() {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedAgent, setSelectedAgent] = useState<AIAgent | null>(null);
  const [editingAgent, setEditingAgent] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [actionError, setActionError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [activity, setActivity] = useState<agentService.AgentActivity[]>([]);
  const [processing, setProcessing] = useState(false);

  function loadAgents() {
    let active = true;
    setLoading(true);
    setError(false);
    setErrorMessage('');
    agentService
      .listAgents()
      .then((a) => active && setAgents(a))
      .catch((err) => {
        if (!active) return;
        setError(true);
        setErrorMessage(err instanceof Error ? err.message : 'The server did not return the agent list.');
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }

  useEffect(() => {
    const cancel = loadAgents();
    const interval = window.setInterval(() => {
      agentService.listAgents().then((items) => setAgents(items)).catch(() => undefined);
    }, 15000);
    return () => {
      cancel();
      window.clearInterval(interval);
    };
  }, []);

  const filtered = agents.filter((a) => statusFilter === 'All' || a.status === statusFilter);

  async function toggleStatus(agent: AIAgent) {
    const status = agent.status === 'Active' ? 'Paused' : 'Active';
    setActionError('');
    try {
      const updated = await agentService.updateAgent(agent.id, { status });
      setAgents((current) => current.map((item) => item.id === agent.id ? updated : item));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update agent status.');
    }
  }

  async function deleteAgent(agent: AIAgent) {
    if (!window.confirm(`Delete ${agent.name}?`)) return;
    setActionError('');
    try {
      await agentService.deleteAgent(agent.id);
      setAgents((current) => current.filter((item) => item.id !== agent.id));
      setSelectedAgent(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete agent.');
    }
  }

  function openEdit(agent: AIAgent) {
    setSelectedAgent(agent);
    setEditName(agent.name);
    setEditDescription(agent.description);
    setEditingAgent(true);
  }

  async function saveEdit() {
    if (!selectedAgent) return;
    setActionError('');
    try {
      const updated = await agentService.updateAgent(selectedAgent.id, {
        name: editName.trim(),
        description: editDescription.trim(),
      });
      setAgents((current) => current.map((item) => item.id === updated.id ? updated : item));
      setEditingAgent(false);
      setSelectedAgent(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to edit agent.');
    }
  }

  async function openAgent(item: AIAgent) {
    setSelectedAgent(item);
    setEditingAgent(false);
    setActivity([]);
    try {
      setActivity(await agentService.getAgentActivity(item.id));
    } catch {
      setActivity([]);
    }
  }

  async function processAssignedCustomers() {
    if (!selectedAgent) return;
    setProcessing(true);
    setActionError('');
    try {
      const customers = await customerService.listCustomers({ agentId: selectedAgent.id });
      if (customers.length === 0) {
        setActionError('No uploaded customer records are assigned to this agent.');
        return;
      }
      const result = await agentService.processCustomers(
        selectedAgent.id,
        customers.map((customer) => customer.id)
      );
      setActivity(await agentService.getAgentActivity(selectedAgent.id));
      setActionError(`${result.processed} customer records processed. Next action: ${result.nextAction}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to process assigned customers.');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="AI Agents"
        description="Configure the AI voice personas that make calls on your behalf."
        actions={
          <>
            <Button variant="outline" icon={<RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />} onClick={loadAgents} disabled={loading}>
              Refresh
            </Button>
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => navigate('/agents/new')}>
              Create AI Agent
            </Button>
          </>
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <FilterDropdown label="Status" value={statusFilter} options={['All', 'Active', 'Paused', 'Draft']} onChange={setStatusFilter} />
        <span className="text-xs text-ink-400">{filtered.length} agents</span>
      </div>
      {actionError && <p className="mb-4 rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-600">{actionError}</p>}

      {loading ? (
        <LoadingState label="Loading agents…" />
      ) : error ? (
        <ErrorState title="Unable to load AI agents" description={errorMessage || 'The server did not return the agent list.'} onRetry={loadAgents} />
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
            <AgentCard
              key={agent.id}
              agent={agent}
              onView={openAgent}
              onEdit={openEdit}
              onToggleStatus={toggleStatus}
              onDelete={deleteAgent}
            />
          ))}
        </div>
      )}
      <Modal
        open={!!selectedAgent}
        onClose={() => { setSelectedAgent(null); setEditingAgent(false); }}
        title={editingAgent ? 'Edit AI Agent' : selectedAgent?.name || 'AI Agent'}
        description={editingAgent ? 'Update the agent details stored in Supabase.' : selectedAgent?.type}
        footer={
          editingAgent ? (
            <>
              <Button variant="outline" size="sm" onClick={() => setEditingAgent(false)}>Cancel</Button>
              <Button size="sm" onClick={saveEdit} disabled={!editName.trim()}>Save</Button>
            </>
          ) : (
            selectedAgent ? (
              <>
                <Button variant="outline" size="sm" onClick={() => openEdit(selectedAgent)}>Edit</Button>
                <Button variant="outline" size="sm" onClick={processAssignedCustomers} loading={processing}>
                  Process Assigned
                </Button>
                <Button size="sm" onClick={() => toggleStatus(selectedAgent)}>
                  {selectedAgent.status === 'Active' ? 'Pause' : 'Activate'}
                </Button>
              </>
            ) : null
          )
        }
      >
        {selectedAgent && (
          editingAgent ? (
            <div className="space-y-3">
              <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" />
              <textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} rows={3} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" />
            </div>
          ) : (
            <div className="space-y-3 text-sm text-ink-600">
              <p>{selectedAgent.description || 'No description provided.'}</p>
              <p><span className="font-medium text-ink-800">Status:</span> {selectedAgent.status}</p>
              <p><span className="font-medium text-ink-800">Languages:</span> {selectedAgent.languages.join(', ') || 'None configured'}</p>
              <div>
                <p className="font-medium text-ink-800">Activity history</p>
                {activity.length === 0 ? (
                  <p className="mt-1 text-xs text-ink-400">No activity recorded.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {activity.slice(0, 8).map((item) => (
                      <div key={item.id} className="rounded-lg bg-ink-50 px-3 py-2">
                        <p className="text-xs font-medium text-ink-800">{item.action}</p>
                        <p className="mt-0.5 text-xs text-ink-500">{item.details}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </Modal>
    </div>
  );
}
