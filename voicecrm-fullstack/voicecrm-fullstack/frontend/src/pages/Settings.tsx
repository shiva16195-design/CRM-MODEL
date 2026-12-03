import React, { useEffect, useState } from 'react';
import {
  Bell,
  Bot,
  Building2,
  Phone,
  Plug,
  Shield,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardBody, CardHeader, Button, Avatar } from '@/components/ui/primitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';
import { useAuth } from '@/hooks/useAuth';
import { currentCompany } from '@/data/mockData';
import * as teamService from '@/services/teamService';
import type { Role, TeamMember } from '@/types';

const SECTIONS = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'company', label: 'Company', icon: Building2 },
  { key: 'team', label: 'Team Members', icon: Users },
  { key: 'roles', label: 'Roles & Permissions', icon: Shield },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'calling', label: 'Calling Settings', icon: Phone },
  { key: 'ai', label: 'AI Settings', icon: Bot },
  { key: 'security', label: 'Security', icon: Shield },
  { key: 'integrations', label: 'Integrations', icon: Plug },
] as const;

type SectionKey = (typeof SECTIONS)[number]['key'];

function ToggleRow({ label, description, defaultChecked = true }: { label: string; description: string; defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between border-b border-ink-50 py-3.5 last:border-0">
      <div>
        <p className="text-sm font-medium text-ink-800">{label}</p>
        <p className="text-xs text-ink-500">{description}</p>
      </div>
      <button
        onClick={() => setChecked((c) => !c)}
        className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-signal-600' : 'bg-ink-200')}
        aria-pressed={checked}
      >
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-5' : 'translate-x-0.5')} />
      </button>
    </div>
  );
}

function LabeledInput({ label, defaultValue, type = 'text' }: { label: string; defaultValue?: string; type?: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink-700">{label}</label>
      <input type={type} defaultValue={defaultValue} className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400" />
    </div>
  );
}

export function Settings() {
  const { user } = useAuth();
  const [active, setActive] = useState<SectionKey>('profile');
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('Agent');

  useEffect(() => {
    teamService.listTeamMembers().then(setTeam);
  }, []);

  async function handleInvite() {
    if (!inviteEmail) return;
    const member = await teamService.inviteTeamMember(inviteEmail, inviteRole);
    setTeam((t) => [...t, member]);
    setInviteEmail('');
    setInviteOpen(false);
  }

  const teamColumns: Column<TeamMember>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (m) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={m.name} size={28} />
          <span className="font-medium text-ink-800">{m.name}</span>
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (m) => <span className="text-ink-500">{m.email}</span> },
    { key: 'role', header: 'Role', render: (m) => m.role },
    { key: 'status', header: 'Status', render: (m) => <StatusBadge status={m.status} /> },
    {
      key: 'actions',
      header: '',
      headerClassName: 'text-right',
      className: 'text-right',
      render: () => (
        <Button variant="ghost" size="sm">
          Manage
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Settings" description="Manage your workspace, team, and AI voice configuration." />

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Section nav */}
        <div className="flex gap-1 overflow-x-auto lg:w-56 lg:shrink-0 lg:flex-col lg:overflow-visible">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              onClick={() => setActive(s.key)}
              className={cn(
                'flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium lg:w-full',
                active === s.key ? 'bg-signal-50 text-signal-700' : 'text-ink-500 hover:bg-ink-100'
              )}
            >
              <s.icon className="h-4 w-4" /> {s.label}
            </button>
          ))}
        </div>

        {/* Section content */}
        <div className="flex-1 space-y-4">
          {active === 'profile' && (
            <Card>
              <CardHeader>
                <p className="font-display text-sm font-semibold text-ink-800">Profile</p>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar name={user?.fullName ?? 'User'} size={56} />
                  <Button variant="outline" size="sm">
                    Change photo
                  </Button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <LabeledInput label="Full name" defaultValue={user?.fullName} />
                  <LabeledInput label="Email" defaultValue={user?.email} type="email" />
                </div>
                <div className="flex justify-end">
                  <Button size="sm">Save changes</Button>
                </div>
              </CardBody>
            </Card>
          )}

          {active === 'company' && (
            <Card>
              <CardHeader>
                <p className="font-display text-sm font-semibold text-ink-800">Company</p>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <LabeledInput label="Company name" defaultValue={currentCompany.name} />
                  <LabeledInput label="Industry" defaultValue={currentCompany.industry} />
                  <LabeledInput label="Timezone" defaultValue={currentCompany.timezone} />
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink-700">Plan</label>
                    <StatusBadge status="Active" className="mt-1" />
                    <span className="ml-2 text-sm text-ink-600">{currentCompany.plan} plan</span>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button size="sm">Save changes</Button>
                </div>
              </CardBody>
            </Card>
          )}

          {active === 'team' && (
            <Card>
              <CardHeader>
                <p className="font-display text-sm font-semibold text-ink-800">Team Members</p>
                <Button size="sm" icon={<UserPlus className="h-3.5 w-3.5" />} onClick={() => setInviteOpen(true)}>
                  Invite member
                </Button>
              </CardHeader>
              <DataTable columns={teamColumns} rows={team} rowKey={(m) => m.id} />
            </Card>
          )}

          {active === 'roles' && (
            <Card>
              <CardHeader>
                <p className="font-display text-sm font-semibold text-ink-800">Roles & Permissions</p>
              </CardHeader>
              <CardBody className="space-y-4">
                {[
                  { role: 'Admin', desc: 'Full access to billing, integrations, team management, and all data.' },
                  { role: 'Manager', desc: 'Can manage campaigns, agents, and customers, but not billing or team roles.' },
                  { role: 'Agent / User', desc: 'Can view assigned customers, calls, and follow-ups only.' },
                ].map((r) => (
                  <div key={r.role} className="rounded-xl border border-ink-100 p-4">
                    <p className="font-display text-sm font-semibold text-ink-800">{r.role}</p>
                    <p className="mt-1 text-sm text-ink-500">{r.desc}</p>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}

          {active === 'notifications' && (
            <Card>
              <CardHeader>
                <p className="font-display text-sm font-semibold text-ink-800">Notifications</p>
              </CardHeader>
              <CardBody>
                <ToggleRow label="Campaign completed" description="Get notified when a campaign finishes running." />
                <ToggleRow label="Follow-ups due" description="Daily digest of follow-ups due that day." />
                <ToggleRow label="CRM sync status" description="Alerts when a CRM sync succeeds or fails." />
                <ToggleRow label="Agent performance alerts" description="Notify when an AI agent's success rate drops sharply." defaultChecked={false} />
              </CardBody>
            </Card>
          )}

          {active === 'calling' && (
            <Card>
              <CardHeader>
                <p className="font-display text-sm font-semibold text-ink-800">Calling Settings</p>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <LabeledInput label="Default calling hours (start)" defaultValue="09:00" />
                  <LabeledInput label="Default calling hours (end)" defaultValue="18:00" />
                  <LabeledInput label="Max concurrent calls" defaultValue="10" />
                  <LabeledInput label="Retry attempts on no-answer" defaultValue="2" />
                </div>
                <ToggleRow label="Record calls" description="Store call recordings for QA and training." />
                <ToggleRow label="Respect do-not-call list" description="Automatically skip numbers on your DNC list." />
              </CardBody>
            </Card>
          )}

          {active === 'ai' && (
            <Card>
              <CardHeader>
                <p className="font-display text-sm font-semibold text-ink-800">AI Settings</p>
              </CardHeader>
              <CardBody>
                <ToggleRow label="Allow agents to update CRM automatically" description="AI agents can write notes and update lead status without approval." />
                <ToggleRow label="Allow human transfer" description="AI agents can transfer complex calls to a live team member." />
                <ToggleRow label="Sentiment-based escalation" description="Automatically flag calls with negative sentiment for review." />
              </CardBody>
            </Card>
          )}

          {active === 'security' && (
            <Card>
              <CardHeader>
                <p className="font-display text-sm font-semibold text-ink-800">Security</p>
              </CardHeader>
              <CardBody>
                <ToggleRow label="Two-factor authentication" description="Require a verification code at login." defaultChecked={false} />
                <ToggleRow label="Restrict data export" description="Only Admins can export customer or call data." />
                <ToggleRow label="Call recording access" description="Only Managers and Admins can play back call recordings." />
              </CardBody>
            </Card>
          )}

          {active === 'integrations' && (
            <Card>
              <CardHeader>
                <p className="font-display text-sm font-semibold text-ink-800">Integrations</p>
              </CardHeader>
              <CardBody>
                <p className="text-sm text-ink-500">
                  Manage CRM connections from the dedicated{' '}
                  <a href="/crm-integrations" className="font-medium text-signal-600 hover:underline">
                    CRM Integrations
                  </a>{' '}
                  page.
                </p>
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite team member"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleInvite}>
              Send invite
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Email address</label>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="colleague@company.com"
              className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as Role)}
              className="w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm focus:border-signal-400"
            >
              <option>Admin</option>
              <option>Manager</option>
              <option>Agent</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
