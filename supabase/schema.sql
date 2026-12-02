-- PhotoFit database: run this once in Supabase → SQL Editor.
-- Users sign in with Supabase Auth (email code or Google). Paid access lives
-- here, so it works on every device the user signs in on.

create table if not exists public.entitlements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  credits integer not null default 0 check (credits >= 0),       -- clean downloads left (₦300 pack = 5)
  pass_until timestamptz,                                         -- daily access expiry
  ai_credits integer not null default 0 check (ai_credits >= 0),  -- AI edits left
  updated_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  reference text not null unique,                                 -- Paystack reference (blocks replays)
  plan text not null,
  amount_kobo integer not null,
  created_at timestamptz not null default now()
);

alter table public.entitlements enable row level security;
alter table public.purchases enable row level security;

-- Users can read their own rows. All writes go through the functions below,
-- which only the server (service role) may call.
drop policy if exists "read own entitlements" on public.entitlements;
create policy "read own entitlements" on public.entitlements for select using (auth.uid() = user_id);
drop policy if exists "read own purchases" on public.purchases;
create policy "read own purchases" on public.purchases for select using (auth.uid() = user_id);

-- Record a verified payment and add what it buys. Returns false if the
-- reference was already used.
create or replace function public.grant_purchase(
  p_user uuid, p_reference text, p_plan text, p_amount integer,
  p_credits integer, p_pass_hours integer, p_ai integer
) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  insert into purchases (user_id, reference, plan, amount_kobo)
  values (p_user, p_reference, p_plan, p_amount)
  on conflict (reference) do nothing;
  if not found then
    return false;
  end if;

  insert into entitlements (user_id, credits, pass_until, ai_credits)
  values (
    p_user,
    p_credits,
    case when p_pass_hours > 0 then now() + make_interval(hours => p_pass_hours) end,
    p_ai
  )
  on conflict (user_id) do update set
    credits = entitlements.credits + excluded.credits,
    pass_until = case
      when p_pass_hours > 0 then greatest(coalesce(entitlements.pass_until, now()), now()) + make_interval(hours => p_pass_hours)
      else entitlements.pass_until
    end,
    ai_credits = entitlements.ai_credits + excluded.ai_credits,
    updated_at = now();
  return true;
end;
$$;

-- Use one clean download. Returns 'pass', 'credit' or 'none'.
create or replace function public.consume_download(p_user uuid) returns text
language plpgsql security definer set search_path = public as $$
declare
  e entitlements%rowtype;
begin
  select * into e from entitlements where user_id = p_user for update;
  if not found then
    return 'none';
  end if;
  if e.pass_until is not null and e.pass_until > now() then
    return 'pass';
  end if;
  if e.credits > 0 then
    update entitlements set credits = credits - 1, updated_at = now() where user_id = p_user;
    return 'credit';
  end if;
  return 'none';
end;
$$;

-- Use one AI edit. Returns true if one was available.
create or replace function public.consume_ai(p_user uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update entitlements set ai_credits = ai_credits - 1, updated_at = now()
  where user_id = p_user and ai_credits > 0;
  return found;
end;
$$;

revoke all on function public.grant_purchase(uuid, text, text, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.consume_download(uuid) from public, anon, authenticated;
revoke all on function public.consume_ai(uuid) from public, anon, authenticated;
grant execute on function public.grant_purchase(uuid, text, text, integer, integer, integer, integer) to service_role;
grant execute on function public.consume_download(uuid) to service_role;
grant execute on function public.consume_ai(uuid) to service_role;
