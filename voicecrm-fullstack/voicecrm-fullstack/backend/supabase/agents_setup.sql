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

alter table public.agents enable row level security;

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

insert into public.agents (name, type, description, goal, status, tone, languages)
values
  ('Ava', 'Sales Agent', 'Qualifies inbound and outbound leads and books product demos.', 'Qualify leads and schedule product demos.', 'Active', 'Friendly', '["English","Tamil","Hindi"]'::jsonb),
  ('Neo', 'Customer Support Agent', 'Handles first-line support queries and triages escalations.', 'Resolve common support questions and escalate the rest to a human agent.', 'Active', 'Helpful', '["English","Hindi","Telugu"]'::jsonb),
  ('Pixel', 'Payment Reminder Agent', 'Reaches out to customers with upcoming or overdue payments.', 'Remind customers of payments and collect confirmation of intent to pay.', 'Active', 'Professional', '["English","Tamil"]'::jsonb),
  ('Sol', 'Appointment Agent', 'Books, confirms and reschedules customer appointments.', 'Confirm appointment slots and reduce no-show rates.', 'Active', 'Concise', '["English","Kannada"]'::jsonb),
  ('Iris', 'Feedback Agent', 'Runs post-purchase feedback and CSAT calls.', 'Collect structured feedback and flag detractors for follow-up.', 'Active', 'Friendly', '["English","Malayalam"]'::jsonb)
on conflict (name) do nothing;
