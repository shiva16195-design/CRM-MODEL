import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CalendarClock, Mail, MapPin, PenSquare, Phone, PhoneCall, StickyNote } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardBody, CardHeader, Button, Avatar } from '@/components/ui/primitives';
import { StatusBadge, LeadScorePill } from '@/components/ui/StatusBadge';
import { LoadingState, ErrorState } from '@/components/ui/States';
import { CallTimeline } from '@/components/domain/CallTimeline';
import { Modal } from '@/components/ui/Modal';
import { formatDate, formatDateTime } from '@/utils/format';
import * as customerService from '@/services/customerService';
import * as callService from '@/services/callService';
import { useAuth } from '@/hooks/useAuth';
import type { Customer, Call } from '@/types';

export function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [followUpOpen, setFollowUpOpen] = useState(false);

  function load() {
    if (!id) return;
    setLoading(true);
    setError(false);
    Promise.all([customerService.getCustomer(id), callService.listCalls()])
      .then(([c, allCalls]) => {
        setCustomer(c);
        setCalls(allCalls.filter((call) => call.customerId === id));
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }

  useEffect(load, [id]);

  if (loading) return <LoadingState label="Loading customer…" />;
  if (error || !customer) return <ErrorState title="Unable to load customer" description="This customer may have been removed." onRetry={load} />;

  async function handleAddNote() {
    if (!noteText.trim() || !customer) return;
    await customerService.addCustomerNote(customer.id, noteText.trim(), user?.fullName || 'User');
    setNoteText('');
    setNoteOpen(false);
    load();
  }

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Customers', to: '/customers' }, { label: customer.name }]}
        title={customer.name}
        description={`${customer.company} · ${customer.location}`}
        actions={
          <>
            <Button variant="outline" size="md" icon={<PhoneCall className="h-4 w-4" />}>Call</Button>
            <Button variant="outline" size="md" icon={<CalendarClock className="h-4 w-4" />} onClick={() => setFollowUpOpen(true)}>
              Schedule Follow-up
            </Button>
            <Button variant="outline" size="md" icon={<PenSquare className="h-4 w-4" />}>Edit</Button>
            <Button size="md" icon={<StickyNote className="h-4 w-4" />} onClick={() => setNoteOpen(true)}>Add Note</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-4 lg:col-span-1">
          <Card>
            <CardBody className="flex flex-col items-center text-center">
              <Avatar name={customer.name} size={56} />
              <p className="mt-3 font-display text-base font-semibold text-ink-900">{customer.name}</p>
              <p className="text-sm text-ink-500">{customer.company}</p>
              <div className="mt-3 flex items-center gap-1.5">
                <StatusBadge status={customer.status} />
                <LeadScorePill score={customer.leadScore} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader><p className="font-display text-sm font-semibold text-ink-800">Customer Information</p></CardHeader>
            <CardBody className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-ink-600">
                <Phone className="h-4 w-4 text-ink-400" /> <span className="font-mono">{customer.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-ink-600">
                <Mail className="h-4 w-4 text-ink-400" /> {customer.email}
              </div>
              <div className="flex items-center gap-2.5 text-ink-600">
                <MapPin className="h-4 w-4 text-ink-400" /> {customer.location}
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-ink-100 pt-3">
                <div>
                  <p className="text-xs text-ink-400">Intent</p>
                  <StatusBadge status={customer.intent} className="mt-1" />
                </div>
                <div>
                  <p className="text-xs text-ink-400">Sentiment</p>
                  <StatusBadge status={customer.sentiment} className="mt-1" />
                </div>
                <div>
                  <p className="text-xs text-ink-400">Source</p>
                  <p className="mt-1 text-sm font-medium text-ink-700">{customer.source}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-400">Campaign</p>
                  <p className="mt-1 text-sm font-medium text-ink-700">{customer.campaignName ?? '—'}</p>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader><p className="font-display text-sm font-semibold text-ink-800">Notes</p></CardHeader>
            <CardBody className="space-y-3">
              {customer.notes.length === 0 && <p className="text-sm text-ink-400">No notes yet.</p>}
              {customer.notes.map((n) => (
                <div key={n.id} className="rounded-lg bg-ink-50 p-3">
                  <p className="text-sm text-ink-700">{n.content}</p>
                  <p className="mt-1 text-xs text-ink-400">{n.author} · {formatDate(n.createdAt)}</p>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader><p className="font-display text-sm font-semibold text-ink-800">Call History</p></CardHeader>
            <CardBody>
              {calls.length === 0 ? (
                <p className="py-6 text-center text-sm text-ink-400">No calls yet with this customer.</p>
              ) : (
                <div className="divide-y divide-ink-50">
                  {calls.map((call) => (
                    <button
                      key={call.id}
                      onClick={() => navigate(`/calls/${call.id}`)}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-ink-50/60"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink-800">{call.agentName}</p>
                        <p className="text-xs text-ink-400">{formatDateTime(call.date)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={call.intent} />
                        <StatusBadge status={call.status} />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader><p className="font-display text-sm font-semibold text-ink-800">Timeline</p></CardHeader>
            <CardBody>
              <CallTimeline events={customer.timeline} />
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        title="Add note"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setNoteOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddNote}>Save note</Button>
          </>
        }
      >
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          rows={4}
          placeholder="Write a note about this customer…"
          className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-signal-400"
        />
      </Modal>

      <Modal
        open={followUpOpen}
        onClose={() => setFollowUpOpen(false)}
        title="Schedule follow-up"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setFollowUpOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => setFollowUpOpen(false)}>Schedule</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Date &amp; time</label>
            <input type="datetime-local" className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-signal-400" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Reason</label>
            <input placeholder="e.g. Send pricing details" className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-signal-400" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
