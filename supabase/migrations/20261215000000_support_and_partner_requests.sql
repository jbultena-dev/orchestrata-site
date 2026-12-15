-- orchestrata.io becomes the Advertiz.ai build and support site. The form gains two paths:
--   partner: processors, consultants and IT shops who want to refer, resell or set up clients
--   support: existing Advertiz.ai customers asking for help (sent from /support/)
-- Small businesses and organizations can also ask for a custom build on Advertiz.ai.

alter table public.orchestrata_inquiries drop constraint orchestrata_inquiries_kind_check;
alter table public.orchestrata_inquiries add constraint orchestrata_inquiries_kind_check
  check (kind in ('hire', 'work', 'smb', 'partner', 'support'));

alter table public.orchestrata_inquiries drop constraint orchestrata_inquiries_interests_check;
alter table public.orchestrata_inquiries add constraint orchestrata_inquiries_interests_check
  check (cardinality(interests) between 1 and 7
         and interests <@ array['consulting', 'staffing', 'workflows', 'custom',
                                'messages', 'bookings', 'reviews', 'social', 'store', 'payments',
                                'refer', 'resell', 'implement', 'account']);

alter table public.orchestrata_inquiries
  add column partner_type text check (partner_type in ('processor', 'consultant', 'it_msp', 'other')),
  add column clients_served text check (clients_served in ('1_10', '11_50', '51_200', '200_plus')),
  add column urgency text check (urgency in ('blocking', 'soon', 'question'));

comment on table public.orchestrata_inquiries is
  'orchestrata.io forms. kind: smb = small business (Advertiz.ai setup or custom build); hire = organization wanting consulting, custom builds, workflows or staff; work = consultant or candidate; partner = processor, consultant or IT shop wanting to partner; support = existing Advertiz.ai customer asking for help. Written by the orchestrata-inquiry Edge Function only.';
