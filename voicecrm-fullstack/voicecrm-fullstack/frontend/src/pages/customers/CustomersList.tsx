import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Upload, UserPlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Button, Pagination } from '@/components/ui/primitives';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchBar';
import { StatusBadge, LeadScorePill } from '@/components/ui/StatusBadge';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Avatar } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDate } from '@/utils/format';
import * as customerService from '@/services/customerService';
import * as agentService from '@/services/agentService';
import * as XLSX from 'xlsx';
import type { Customer, LeadStatus } from '@/types';
import type { AIAgent } from '@/types';

const STATUS_OPTIONS: (LeadStatus | 'All')[] = ['All', 'New', 'Contacted', 'Interested', 'Qualified', 'Not Interested', 'Converted', 'Follow-up'];
const INTENT_OPTIONS = ['All', 'Interested', 'Not Interested', 'Pricing', 'Support', 'Callback', 'Appointment', 'Unknown'];
const SENTIMENT_OPTIONS = ['All', 'Positive', 'Neutral', 'Negative'];

const PAGE_SIZE = 10;

export function CustomersList() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [status, setStatus] = useState<string>('All');
  const [intent, setIntent] = useState('All');
  const [sentiment, setSentiment] = useState('All');
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerCompany, setCustomerCompany] = useState('');
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [importAgentId, setImportAgentId] = useState('');
  const [importRows, setImportRows] = useState<customerService.CustomerImportRow[]>([]);
  const [importFileName, setImportFileName] = useState('');
  const [importMimeType, setImportMimeType] = useState('');
  const [importFileSize, setImportFileSize] = useState(0);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  async function handleAddCustomer() {
    if (!customerName.trim() || savingCustomer) return;
    setSavingCustomer(true);
    try {
      const created = await customerService.createCustomer({
        name: customerName.trim(),
        phone: customerPhone.trim(),
        email: customerEmail.trim(),
        company: customerCompany.trim(),
      });
      setCustomers((current) => [created, ...current]);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setCustomerCompany('');
      setAddOpen(false);
    } finally {
      setSavingCustomer(false);
    }
  }

  useEffect(() => {
    agentService.listAgents()
      .then(setAgents)
      .catch(() => setAgents([]));
  }, []);

  function normalizeImportRow(raw: Record<string, unknown>): customerService.CustomerImportRow {
    const get = (...keys: string[]) => {
      for (const key of keys) {
        const match = Object.entries(raw).find(([name]) => name.trim().toLowerCase() === key);
        if (match) return String(match[1] ?? '').trim();
      }
      return '';
    };
    return {
      name: get('name', 'full name', 'customer', 'customer name'),
      company: get('company', 'company name', 'organization'),
      phone: get('phone', 'phone number', 'mobile'),
      email: get('email', 'email address'),
      location: get('location', 'city', 'address'),
      status: get('status', 'lead status') || 'New',
      intent: get('intent') || 'Unknown',
      sentiment: get('sentiment') || 'Neutral',
    };
  }

  async function handleImportFile(file: File) {
    setImportError('');
    setImportRows([]);
    setImportFileName(file.name);
    setImportMimeType(file.type);
    setImportFileSize(file.size);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      if (!sheet) throw new Error('The selected file does not contain a worksheet.');
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      setImportRows(rawRows.map(normalizeImportRow));
      if (rawRows.length === 0) setImportError('No rows were found in the uploaded file.');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Unable to read the uploaded file.');
    }
  }

  async function handleStartImport() {
    if (!importAgentId) {
      setImportError('Select an AI agent for the imported records.');
      return;
    }
    if (importRows.length === 0) {
      setImportError('Choose a CSV or Excel file first.');
      return;
    }
    setImporting(true);
    setImportError('');
    try {
      const result = await customerService.importCustomers({
        fileName: importFileName,
        mimeType: importMimeType,
        fileSize: importFileSize,
        agentId: importAgentId,
        rows: importRows,
      });
      setImportOpen(false);
      setImportRows([]);
      setImportFileName('');
      setImportAgentId('');
      customerService.listCustomers({}).then(setCustomers);
      setActionMessage(`${result.imported} customers imported; ${result.rejected} rejected.`);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Unable to import customers.');
    } finally {
      setImporting(false);
    }
  }

  useEffect(() => {
    setLoading(true);
    let active = true;
    customerService
      .listCustomers({ search: debouncedSearch, status: status as LeadStatus | 'All', intent, sentiment })
      .then((res) => {
        if (!active) return;
        setCustomers(res);
        setError(false);
        setPage(1);
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [debouncedSearch, status, intent, sentiment]);

  const paged = useMemo(() => customers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [customers, page]);
  const pageCount = Math.max(1, Math.ceil(customers.length / PAGE_SIZE));

  const columns: Column<Customer>[] = [
    {
      key: 'customer',
      header: 'Customer',
      render: (c) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={c.name} size={30} />
          <div>
            <p className="font-medium text-ink-800">{c.name}</p>
            <p className="text-xs text-ink-400">{c.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'company', header: 'Company', render: (c) => c.company },
    { key: 'phone', header: 'Phone', render: (c) => <span className="font-mono text-xs">{c.phone}</span> },
    { key: 'status', header: 'Lead Status', render: (c) => <StatusBadge status={c.status} /> },
    { key: 'score', header: 'Lead Score', render: (c) => <LeadScorePill score={c.leadScore} /> },
    { key: 'lastContacted', header: 'Last Contacted', render: (c) => (c.lastContacted ? formatDate(c.lastContacted) : '—') },
    { key: 'nextFollowUp', header: 'Next Follow-up', render: (c) => (c.nextFollowUp ? formatDate(c.nextFollowUp) : '—') },
    {
      key: 'actions',
      header: '',
      render: (c) => (
        <button onClick={(e) => { e.stopPropagation(); navigate(`/customers/${c.id}`); }} className="text-xs font-medium text-signal-600 hover:underline">
          View
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Manage every lead and customer synced into VoiceCRM AI."
        actions={
          <>
            <Button variant="outline" size="md" icon={<Upload className="h-4 w-4" />} onClick={() => setImportOpen(true)}>
              Import
            </Button>
            <Button variant="outline" size="md" icon={<Download className="h-4 w-4" />}>
              Export
            </Button>
            <Button size="md" icon={<UserPlus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
              Add Customer
            </Button>
          </>
        }
      />

      {actionMessage && (
        <p className="mb-4 rounded-lg bg-success-50 px-3 py-2 text-sm text-success-600">{actionMessage}</p>
      )}

      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-ink-100 p-4">
          <SearchBar value={search} onChange={setSearch} placeholder="Search customers…" className="w-full sm:w-64" />
          <FilterDropdown label="Status" value={status} options={STATUS_OPTIONS} onChange={setStatus} />
          <FilterDropdown label="Intent" value={intent} options={INTENT_OPTIONS} onChange={setIntent} />
          <FilterDropdown label="Sentiment" value={sentiment} options={SENTIMENT_OPTIONS} onChange={setSentiment} />
          <span className="ml-auto text-xs text-ink-400">{customers.length} customers</span>
        </div>

        <DataTable
          columns={columns}
          rows={paged}
          rowKey={(c) => c.id}
          isLoading={loading}
          error={error}
          emptyTitle="No customers found"
          emptyDescription="Try adjusting your filters, or add a new customer to get started."
          onRowClick={(c) => navigate(`/customers/${c.id}`)}
        />
        <Pagination page={page} pageCount={pageCount} onChange={setPage} />
      </Card>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add customer"
        description="Manually add a customer or lead to your CRM."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddCustomer} disabled={savingCustomer || !customerName.trim()}>
              {savingCustomer ? 'Saving…' : 'Save customer'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Full name</label>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-signal-400" placeholder="Enter full name" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Phone</label>
              <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-signal-400" placeholder="Enter phone number" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Email</label>
              <input value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-signal-400" placeholder="Enter email address" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Company</label>
            <input value={customerCompany} onChange={(e) => setCustomerCompany(e.target.value)} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-signal-400" placeholder="Enter company name" />
          </div>
        </div>
      </Modal>

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import customers"
        description="Upload a CSV or Excel file and assign every valid row to an AI agent."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setImportOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleStartImport} loading={importing} disabled={importRows.length === 0 || !importAgentId}>
              Start import
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink-200 px-6 py-10 text-center cursor-pointer">
            <Upload className="h-6 w-6 text-ink-400" />
            <p className="text-sm font-medium text-ink-700">{importFileName || 'Choose a CSV or Excel file'}</p>
            <p className="text-xs text-ink-400">.csv, .xls, or .xlsx</p>
            <input
              type="file"
              accept=".csv,.xls,.xlsx,text/csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleImportFile(e.target.files[0])}
            />
          </label>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Assign to AI agent</label>
            <select
              value={importAgentId}
              onChange={(e) => setImportAgentId(e.target.value)}
              className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm"
            >
              <option value="">Select an agent</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>{agent.name} — {agent.type}</option>
              ))}
            </select>
          </div>
          {importRows.length > 0 && (
            <p className="text-xs text-ink-500">{importRows.length} valid rows ready to import.</p>
          )}
          {importError && (
            <p className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-600">{importError}</p>
          )}
        </div>
      </Modal>
    </div>
  );
}
