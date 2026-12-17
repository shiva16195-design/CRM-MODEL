import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Loader2, RefreshCcw } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardBody } from '@/components/ui/primitives';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/States';
import { formatRelativeTime, formatNumber } from '@/utils/format';
import * as crmService from '@/services/crmService';
import type { CRMConnection, CRMProvider } from '@/types';

const PROVIDER_COLORS: Record<CRMProvider, string> = {
  HubSpot: 'bg-orange-50 text-orange-600',
  Salesforce: 'bg-info-50 text-info-600',
  Zoho: 'bg-danger-50 text-danger-600',
  Supabase: 'bg-success-50 text-success-600',
};

export function CRMIntegrations() {
  const [connections, setConnections] = useState<CRMConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [connecting, setConnecting] = useState<CRMProvider | null>(null);
  const [syncing, setSyncing] = useState<CRMProvider | null>(null);
  const [modalProvider, setModalProvider] = useState<CRMProvider | null>(null);
  const [supabaseProjectUrl, setSupabaseProjectUrl] = useState('');
  const [supabaseApiKey, setSupabaseApiKey] = useState('');
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [supabaseMessage, setSupabaseMessage] = useState('');

  function reload() {
    setLoading(true);
    setError(false);
    crmService
      .listCrmConnections()
      .then((res) => setConnections(res))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    reload();
  }, []);

  async function handleConnect(provider: CRMProvider) {
    if (provider === 'Supabase') {
      setConnecting(provider);
      try {
        const result = await crmService.configureSupabase(supabaseProjectUrl, supabaseApiKey);
        setSupabaseMessage(result.message);
        setModalProvider(null);
        reload();
      } catch (err) {
        setSupabaseMessage(err instanceof Error ? err.message : 'Unable to connect to Supabase.');
      } finally {
        setConnecting(null);
      }
      return;
    }
    setConnecting(provider);
    try {
      await crmService.connectCrm(provider);
      setModalProvider(null);
      reload();
    } catch {
      setError(true);
    } finally {
      setConnecting(null);
    }
  }

  async function handleTestSupabase() {
    setTestingSupabase(true);
    setSupabaseMessage('');
    try {
      const result = await crmService.testSupabase();
      setSupabaseMessage(result.message);
    } catch (err) {
      setSupabaseMessage(err instanceof Error ? err.message : 'Supabase connection test failed.');
    } finally {
      setTestingSupabase(false);
    }
  }

  async function handleDisconnect(provider: CRMProvider) {
    try {
      await crmService.disconnectCrm(provider);
      reload();
    } catch {
      setError(true);
    }
  }

  async function handleSync(provider: CRMProvider) {
    setSyncing(provider);
    try {
      await crmService.syncCrm(provider);
      reload();
    } catch {
      setError(true);
    } finally {
      setSyncing(null);
    }
  }

  if (loading) return <LoadingState label="Loading integrations…" />;
  if (error) return <ErrorState title="Unable to load CRM integrations" description="Check your connection and try again." onRetry={reload} />;

  return (
    <div>
      <PageHeader title="CRM Integrations" description="Sync leads, deals, and contacts between VoiceCRM AI and your CRM." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {connections.map((conn) => (
          <Card key={conn.id}>
            <CardBody>
              <div className="flex items-start justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${PROVIDER_COLORS[conn.provider]}`}>
                  <Building2 className="h-5 w-5" />
                </div>
                {conn.connected && (
                  <span className="flex items-center gap-1 rounded-full bg-success-50 px-2.5 py-1 text-xs font-medium text-success-600">
                    <CheckCircle2 className="h-3 w-3" /> Connected
                  </span>
                )}
              </div>
              <p className="mt-3 font-display text-sm font-semibold text-ink-900">{conn.provider}</p>
              <p className="mt-1 text-sm text-ink-500">{conn.description}</p>

              {conn.connected ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-500">
                    Last synced {conn.lastSyncedAt ? formatRelativeTime(conn.lastSyncedAt) : 'never'}
                    {conn.recordsSynced && <> · {formatNumber(conn.recordsSynced)} records</>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handleSync(conn.provider)} disabled={syncing === conn.provider}>
                      {syncing === conn.provider ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCcw className="h-3.5 w-3.5" />}
                      Sync Now
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1" onClick={() => handleDisconnect(conn.provider)}>
                      Disconnect
                    </Button>
                  </div>
                </div>
              ) : (
                <Button className="mt-4 w-full" size="sm" onClick={() => setModalProvider(conn.provider)}>
                  Connect
                </Button>
              )}
            </CardBody>
          </Card>
        ))}
        {connections.length === 0 && (
          <div className="md:col-span-2 lg:col-span-3">
            <EmptyState
              icon={<Building2 className="h-5 w-5" />}
              title="No CRM integrations"
              description="Configured CRM providers will appear here."
            />
          </div>
        )}
      </div>

      <Modal
        open={!!modalProvider}
        onClose={() => setModalProvider(null)}
        title={`Connect ${modalProvider}`}
        description="Configure the provider integration for this workspace."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setModalProvider(null)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => modalProvider && handleConnect(modalProvider)} loading={connecting === modalProvider}>
              {modalProvider === 'Supabase' ? 'Connect Supabase' : 'Authorize & Connect'}
            </Button>
          </>
        }
      >
        {modalProvider === 'Supabase' ? (
          <div className="space-y-3 text-sm text-ink-600">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Project URL</label>
              <input
                value={supabaseProjectUrl}
                onChange={(e) => setSupabaseProjectUrl(e.target.value)}
                placeholder="https://your-project.supabase.co"
                className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">API key</label>
              <input
                type="password"
                value={supabaseApiKey}
                onChange={(e) => setSupabaseApiKey(e.target.value)}
                placeholder="Enter the Supabase server API key"
                className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleTestSupabase} loading={testingSupabase}>
                Test Connection
              </Button>
              {supabaseMessage && <span className="text-xs text-ink-500">{supabaseMessage}</span>}
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-ink-600">
            <p>VoiceCRM AI is requesting access to:</p>
            <ul className="space-y-1.5">
              {['Read contacts and leads', 'Read and update deal stages', 'Create notes and tasks'].map((perm) => (
                <li key={perm} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-success-500" /> {perm}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </div>
  );
}
