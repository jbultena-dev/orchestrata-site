-- Inquiries from the form on orchestrata.io: clients who want AI consulting or staff,
-- and consultants or candidates looking for work. Written only by the
-- orchestrata-inquiry Edge Function (service role); nobody can read or write it through
-- the public API. View it in the Supabase dashboard's Table Editor.

create table public.orchestrata_inquiries (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  kind          text not null check (kind in ('hire', 'work')),
  interests     text[] not null check (cardinality(interests) between 1 and 2
                                       and interests <@ array['consulting', 'staffing']),
  name          text not null check (char_length(name) between 1 and 120),
  email         text not null check (char_length(email) between 6 and 254),
  phone         text check (char_length(phone) <= 40),
  -- Hiring: who they are and what they need
  organization  text check (char_length(organization) <= 160),
  org_type      text check (org_type in ('business', 'ca_public', 'public', 'nonprofit')),
  needs         text check (char_length(needs) <= 1000),
  timeline      text check (timeline in ('now', '1_3_months', '3_plus_months', 'exploring')),
  -- Looking for work: what they do and when they can start
  skills        text check (char_length(skills) <= 1000),
  profile_url   text check (char_length(profile_url) <= 300),
  availability  text check (availability in ('now', '30_days', 'later')),
  location      text check (char_length(location) <= 120),
  message       text check (char_length(message) <= 4000),
  -- Follow-up
  status        text not null default 'new' check (status in ('new', 'replied', 'closed', 'spam')),
  notified_at   timestamptz
);

comment on table public.orchestrata_inquiries is
  'orchestrata.io inquiry form. kind: hire = wants consulting or staff; work = consultant or candidate. Written by the orchestrata-inquiry Edge Function only.';

create index orchestrata_inquiries_created_at_idx on public.orchestrata_inquiries (created_at desc);

alter table public.orchestrata_inquiries enable row level security;
revoke all on public.orchestrata_inquiries from anon, authenticated;

-- Rate limiting by salted IP hash: the address itself is never stored.
create table public.inquiry_attempts (
  id          bigint generated always as identity primary key,
  ip_hash     text not null,
  created_at  timestamptz not null default now()
);
create index inquiry_attempts_ip_idx on public.inquiry_attempts (ip_hash, created_at);
create index inquiry_attempts_created_idx on public.inquiry_attempts (created_at);

alter table public.inquiry_attempts enable row level security;
revoke all on public.inquiry_attempts from anon, authenticated;

create or replace function public.inquiry_attempt_allowed(p_ip_hash text, p_per_ip integer, p_global integer)
returns boolean
language plpgsql
security definer
set search_path to ''
as $$
declare
  from_ip integer;
  overall integer;
begin
  delete from public.inquiry_attempts where created_at < now() - interval '24 hours';
  select count(*) into from_ip from public.inquiry_attempts
    where ip_hash = p_ip_hash and created_at > now() - interval '1 hour';
  select count(*) into overall from public.inquiry_attempts where created_at > now() - interval '1 hour';
  insert into public.inquiry_attempts (ip_hash) values (p_ip_hash);
  return from_ip < p_per_ip and overall < p_global;
end;
$$;

revoke execute on function public.inquiry_attempt_allowed(text, integer, integer) from public, anon, authenticated;
grant execute on function public.inquiry_attempt_allowed(text, integer, integer) to service_role;
