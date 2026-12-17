create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null,
  description text not null default '',
  goal text not null default '',
  status text not null default 'Active',
  tone text not null default 'Friendly',
  custom_instructions text,
  conversation_rules jsonb not null default '[]'::jsonb,
  knowledge_base text,
  languages jsonb not null default '[]'::jsonb,
  permissions jsonb not null default '[]'::jsonb,
  voice_settings jsonb not null default '{}'::jsonb,
  calls_handled integer not null default 0,
  success_rate numeric not null default 0,
  created_at timestamptz not null default now(),
  unique (name)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text not null default '',
  phone text not null default '',
  email text not null default '',
  location text not null default '',
  status text not null default 'New',
  lead_score integer not null default 0,
  intent text not null default 'Unknown',
  sentiment text not null default 'Neutral',
  source text not null default 'Manual',
  campaign_id uuid,
  campaign_name text,
  last_contacted timestamptz,
  next_follow_up timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.calls (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null default '',
  agent_id uuid references public.agents(id) on delete set null,
  agent_name text not null default '',
  campaign_id uuid,
  campaign_name text,
  date timestamptz not null default now(),
  duration_sec integer not null default 0,
  status text not null default 'Completed',
  intent text not null default 'Unknown',
  sentiment text not null default 'Neutral',
  transcript jsonb not null default '[]'::jsonb,
  analysis jsonb not null default '{}'::jsonb
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  agent_id uuid references public.agents(id) on delete set null,
  agent_name text not null default '',
  status text not null default 'Draft',
  target_lead_ids jsonb not null default '[]'::jsonb,
  target_lead_count integer not null default 0,
  calls_completed integer not null default 0,
  calls_remaining integer not null default 0,
  success_rate numeric not null default 0,
  interested integer not null default 0,
  not_interested integer not null default 0,
  follow_ups integer not null default 0,
  human_transfers integer not null default 0,
  schedule jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  customer_name text not null default '',
  reason text not null default '',
  date timestamptz not null default now(),
  assigned_to text not null default '',
  status text not null default 'Upcoming',
  created_at timestamptz not null default now()
);

create table if not exists public.crm_connections (
  id text primary key,
  provider text not null unique,
  description text not null default '',
  connected boolean not null default false,
  last_synced_at timestamptz,
  records_synced integer not null default 0,
  project_url text,
  api_key_encrypted text
);

alter table public.agents enable row level security;
alter table public.customers enable row level security;
alter table public.calls enable row level security;
alter table public.campaigns enable row level security;
alter table public.follow_ups enable row level security;
alter table public.crm_connections enable row level security;

drop policy if exists "authenticated users can read agents" on public.agents;
create policy "authenticated users can read agents"
on public.agents for select
to authenticated
using (true);

drop policy if exists "authenticated users can manage agents" on public.agents;
create policy "authenticated users can manage agents"
on public.agents for all
to authenticated
using (true)
with check (true);

insert into public.agents (
  name,
  type,
  description,
  goal,
  status,
  tone,
  languages,
  calls_handled,
  success_rate
)
values
  ('Ava', 'Sales Agent', 'Qualifies inbound and outbound leads and books product demos.', 'Qualify leads and schedule product demos.', 'Active', 'Friendly', '["English","Tamil","Hindi"]'::jsonb, 0, 0),
  ('Neo', 'Customer Support Agent', 'Handles first-line support queries and triages escalations.', 'Resolve common support questions and escalate the rest to a human agent.', 'Active', 'Helpful', '["English","Hindi","Telugu"]'::jsonb, 0, 0),
  ('Pixel', 'Payment Reminder Agent', 'Reaches out to customers with upcoming or overdue payments.', 'Remind customers of payments and collect confirmation of intent to pay.', 'Active', 'Professional', '["English","Tamil"]'::jsonb, 0, 0),
  ('Sol', 'Appointment Agent', 'Books, confirms and reschedules customer appointments.', 'Confirm appointment slots and reduce no-show rates.', 'Active', 'Concise', '["English","Kannada"]'::jsonb, 0, 0),
  ('Iris', 'Feedback Agent', 'Runs post-purchase feedback and CSAT calls.', 'Collect structured feedback and flag detractors for follow-up.', 'Active', 'Friendly', '["English","Malayalam"]'::jsonb, 0, 0)
on conflict (name) do nothing;

alter table public.customers
  add column if not exists assigned_agent_id uuid references public.agents(id) on delete set null,
  add column if not exists upload_id uuid,
  add column if not exists source_file_name text;

alter table public.calls
  add column if not exists workflow text,
  add column if not exists outcome text,
  add column if not exists activity_history jsonb not null default '[]'::jsonb;

alter table public.campaigns
  add column if not exists assigned_agent_id uuid references public.agents(id) on delete set null;

create table if not exists public.customer_uploads (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  mime_type text not null default '',
  file_size integer not null default 0,
  row_count integer not null default 0,
  imported_count integer not null default 0,
  rejected_count integer not null default 0,
  assigned_agent_id uuid references public.agents(id) on delete set null,
  status text not null default 'Imported',
  created_at timestamptz not null default now()
);

alter table public.customers
  add column if not exists upload_id uuid references public.customer_uploads(id) on delete set null;

create table if not exists public.agent_assignments (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  upload_id uuid references public.customer_uploads(id) on delete set null,
  status text not null default 'Queued',
  workflow text not null,
  next_action text,
  result text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.agent_activity (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  assignment_id uuid references public.agent_assignments(id) on delete set null,
  action text not null,
  details text not null default '',
  status text not null default 'Completed',
  created_at timestamptz not null default now()
);

alter table public.customer_uploads enable row level security;
alter table public.agent_assignments enable row level security;
alter table public.agent_activity enable row level security;

drop policy if exists "authenticated users can manage customer uploads" on public.customer_uploads;
create policy "authenticated users can manage customer uploads"
on public.customer_uploads for all
to authenticated
using (true)
with check (true);

drop policy if exists "authenticated users can manage agent assignments" on public.agent_assignments;
create policy "authenticated users can manage agent assignments"
on public.agent_assignments for all
to authenticated
using (true)
with check (true);

drop policy if exists "authenticated users can manage agent activity" on public.agent_activity;
create policy "authenticated users can manage agent activity"
on public.agent_activity for all
to authenticated
using (true)
with check (true);

