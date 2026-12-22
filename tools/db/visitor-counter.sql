-- Visitor counter for casedeck.eu (waitlist project, Ireland).
-- Stores daily totals only: day, page, source, number. No IP address, no
-- device data, no ID, nothing about a single visitor.
--
-- Read the numbers:
--   select day, page, source, visits, views from public.page_counts order by day desc, visits desc;

create table public.counted_pages (
  page text primary key check (page ~ '^/[a-z0-9/-]{0,80}$')
);
comment on table public.counted_pages is 'Pages the counter accepts. Anything else is ignored.';

insert into public.counted_pages (page) values
  ('/'),
  ('/richtzahlen/'),
  ('/richtzahlen/allgemeinchirurgie-hamburg/'),
  ('/richtzahlen/viszeralchirurgie-hamburg/'),
  ('/richtzahlen/orthopaedie-unfallchirurgie-hamburg/'),
  ('/richtzahlen/herzchirurgie-hamburg/'),
  ('/richtzahlen/anaesthesiologie-hamburg/'),
  ('/richtzahlen/innere-medizin-hamburg/'),
  ('/richtzahlen/gastroenterologie-hamburg/'),
  ('/richtzahlen/kardiologie-hamburg/');

create table public.page_counts (
  day date not null,
  page text not null references public.counted_pages (page),
  source text not null,
  views integer not null default 0,
  visits integer not null default 0,
  primary key (day, page, source)
);
comment on table public.page_counts is
  'Daily totals. views = page opened, visits = opened from outside casedeck.eu. No personal data.';

-- No policies: the public key can neither read nor write the tables directly.
alter table public.counted_pages enable row level security;
alter table public.page_counts enable row level security;
revoke all on public.counted_pages, public.page_counts from anon, authenticated;

create function public.count_view(p_page text, p_source text, p_visit boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- Unknown sources become 'other', so nobody can fill the table with junk.
  v_source text := case
    when p_source in ('wa', 'ig', 'tt', 'link', 'search', 'direct', 'internal') then p_source
    else 'other'
  end;
begin
  if not exists (select 1 from public.counted_pages c where c.page = p_page) then
    return;
  end if;
  insert into public.page_counts as t (day, page, source, views, visits)
  values ((now() at time zone 'Europe/Berlin')::date, p_page, v_source, 1,
          case when p_visit then 1 else 0 end)
  on conflict (day, page, source) do update
    set views = t.views + 1, visits = t.visits + excluded.visits;
end;
$$;

revoke all on function public.count_view(text, text, boolean) from public;
grant execute on function public.count_view(text, text, boolean) to anon;
