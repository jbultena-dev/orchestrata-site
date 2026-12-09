-- Small businesses get their own path on the inquiry form: kind 'smb', with the
-- Advertiz.ai products they're interested in and their type of business.
-- Organizations can also ask about workflow automation (UserTasks).

alter table public.orchestrata_inquiries drop constraint orchestrata_inquiries_kind_check;
alter table public.orchestrata_inquiries add constraint orchestrata_inquiries_kind_check
  check (kind in ('hire', 'work', 'smb'));

alter table public.orchestrata_inquiries drop constraint orchestrata_inquiries_interests_check;
alter table public.orchestrata_inquiries add constraint orchestrata_inquiries_interests_check
  check (cardinality(interests) between 1 and 6
         and interests <@ array['consulting', 'staffing', 'workflows',
                                'messages', 'bookings', 'reviews', 'social', 'store', 'payments']);

alter table public.orchestrata_inquiries add column business_type text
  check (business_type in ('salon_spa', 'nails_lash', 'barber', 'fitness', 'restaurant', 'retail', 'other'));

comment on table public.orchestrata_inquiries is
  'orchestrata.io inquiry form. kind: smb = small business (Advertiz.ai products); hire = organization wanting consulting, workflows or staff; work = consultant or candidate. Written by the orchestrata-inquiry Edge Function only.';
