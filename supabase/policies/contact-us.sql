-- Row-level security for portfolio_contact_us_query (the portfolio's Contact Us messages).
--
-- Fixes: 'new row violates row-level security policy for table "portfolio_contact_us_query"'
-- when a visitor submits the contact form on "/".
--
-- Run the whole file in the Supabase dashboard -> SQL Editor. It is safe to run
-- more than once: every object is dropped (if present) and recreated.
--
-- What it allows:
--   * Visitors (anon, not logged in) can INSERT a message addressed to an
--     existing portfolio user. They cannot read, edit or delete any message.
--   * A signed-in user (authenticated) can SELECT and DELETE only the messages
--     addressed to their own portfolio_users row (matched by login email).
--   * Check constraints mirror the form's limits so they can't be bypassed by
--     calling Supabase directly with the public key.

begin;

alter table public.portfolio_contact_us_query enable row level security;

-- ---------------------------------------------------------------------------
-- Helpers. SECURITY DEFINER so the policies don't depend on whatever RLS rules
-- portfolio_users has; each one returns only a yes/no or the caller's own id.
-- ---------------------------------------------------------------------------

create or replace function public.portfolio_user_exists(uid bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.portfolio_users where id = uid);
$$;

-- The portfolio_users id of the signed-in user, or null.
create or replace function public.current_portfolio_user_id()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.portfolio_users
  where lower(email) = lower(auth.jwt() ->> 'email')
  limit 1;
$$;

-- ---------------------------------------------------------------------------
-- Visitors: insert only.
-- The app inserts without reading the row back, so no SELECT policy is needed.
-- ---------------------------------------------------------------------------

grant insert on public.portfolio_contact_us_query to anon;

drop policy if exists "Visitors can send messages to a portfolio" on public.portfolio_contact_us_query;
create policy "Visitors can send messages to a portfolio"
  on public.portfolio_contact_us_query
  for insert
  to anon, authenticated
  with check (public.portfolio_user_exists(user_id));

-- ---------------------------------------------------------------------------
-- Owner: read and delete their own messages (the Contact Us tab in /manage).
-- ---------------------------------------------------------------------------

drop policy if exists "Owners can read their messages" on public.portfolio_contact_us_query;
create policy "Owners can read their messages"
  on public.portfolio_contact_us_query
  for select
  to authenticated
  using (user_id = public.current_portfolio_user_id());

drop policy if exists "Owners can delete their messages" on public.portfolio_contact_us_query;
create policy "Owners can delete their messages"
  on public.portfolio_contact_us_query
  for delete
  to authenticated
  using (user_id = public.current_portfolio_user_id());

-- ---------------------------------------------------------------------------
-- Same limits as lib/contact-schema.ts. NOT VALID: enforced for new rows only,
-- so any older rows that don't fit won't make this script fail.
-- ---------------------------------------------------------------------------

alter table public.portfolio_contact_us_query
  drop constraint if exists contact_us_name_length,
  drop constraint if exists contact_us_email_format,
  drop constraint if exists contact_us_query_length;

alter table public.portfolio_contact_us_query
  add constraint contact_us_name_length
    check (char_length(btrim(name)) between 1 and 100) not valid,
  add constraint contact_us_email_format
    check (char_length(email) <= 254 and email like '%_@_%') not valid,
  add constraint contact_us_query_length
    check (char_length(btrim(query)) between 10 and 2000) not valid;

commit;

-- To check afterwards:
--   select policyname, cmd, roles from pg_policies
--   where tablename = 'portfolio_contact_us_query';
