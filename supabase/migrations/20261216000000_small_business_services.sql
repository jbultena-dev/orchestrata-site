-- Small business inquiries now pick a service: automate a process, cut monthly spend,
-- get found in AI search, or setup, training and support. Earlier values stay valid.
alter table public.orchestrata_inquiries drop constraint orchestrata_inquiries_interests_check;
alter table public.orchestrata_inquiries add constraint orchestrata_inquiries_interests_check
  check (cardinality(interests) between 1 and 7
         and interests <@ array['consulting','staffing','workflows','custom','messages','bookings','reviews','social','store','payments','refer','resell','implement','account','automate','spend','search','support']);
