create extension if not exists pgcrypto with schema extensions;

create type public.app_role as enum ('landlord', 'property_agent', 'tenant', 'property_seeker', 'artisan');
create type public.organization_kind as enum ('landlord', 'agency');
create type public.organization_member_role as enum ('owner', 'manager', 'staff');
create type public.billing_cycle as enum ('monthly', 'quarterly', 'biannual', 'annual');
create type public.lease_status as enum ('draft', 'active', 'ended', 'terminated');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  kind public.organization_kind not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.organization_member_role not null default 'staff',
  permissions text[] not null default '{}',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  address text not null check (char_length(address) between 5 and 240),
  state text not null,
  city text not null,
  lga text not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index properties_org_created_idx on public.properties (organization_id, created_at desc);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  unit_number text not null,
  created_at timestamptz not null default now(),
  unique (property_id, unit_number)
);

create table public.leases (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id),
  unit_id uuid not null references public.units(id),
  rent_kobo bigint not null check (rent_kobo > 0),
  currency char(3) not null default 'NGN' check (currency = 'NGN'),
  billing_cycle public.billing_cycle not null default 'monthly',
  start_date date not null,
  end_date date,
  due_day smallint not null check (due_day between 1 and 28),
  timezone text not null default 'Africa/Lagos',
  status public.lease_status not null default 'draft',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date),
  unique (unit_id, start_date)
);
create index leases_org_status_idx on public.leases (organization_id, status);

create table public.lease_tenants (
  lease_id uuid not null references public.leases(id) on delete cascade,
  tenant_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (lease_id, tenant_id)
);

create table public.rent_invoices (
  id uuid primary key default gen_random_uuid(),
  lease_id uuid not null references public.leases(id),
  period_start date not null,
  period_end date not null,
  due_at timestamptz not null,
  amount_kobo bigint not null check (amount_kobo > 0),
  currency char(3) not null default 'NGN' check (currency = 'NGN'),
  status text not null default 'open' check (status in ('open', 'partially_paid', 'paid', 'void')),
  created_at timestamptz not null default now(),
  check (period_end >= period_start),
  unique (lease_id, period_start)
);

create table public.rent_payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.rent_invoices(id),
  amount_kobo bigint not null check (amount_kobo > 0),
  currency char(3) not null default 'NGN' check (currency = 'NGN'),
  channel text not null check (channel in ('paystack', 'offline')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'failed', 'refunded')),
  provider_reference text unique,
  confirmed_by uuid references auth.users(id),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  resource_type text not null,
  resource_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);

create function public.is_org_member(target_org uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.organization_members m where m.organization_id = target_org and m.user_id = (select auth.uid()))
$$;

create function public.can_manage_org(target_org uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = target_org and m.user_id = (select auth.uid())
      and (m.role in ('owner', 'manager') or 'properties:write' = any(m.permissions))
  )
$$;

create function public.create_organization(org_name text, org_kind public.organization_kind)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  insert into public.organizations (name, kind, created_by) values (trim(org_name), org_kind, (select auth.uid())) returning id into new_id;
  insert into public.organization_members (organization_id, user_id, role, permissions)
  values (new_id, (select auth.uid()), 'owner', array['properties:write','leases:write','members:manage']);
  insert into public.user_roles (user_id, role) values ((select auth.uid()), case when org_kind = 'agency' then 'property_agent'::public.app_role else 'landlord'::public.app_role end) on conflict do nothing;
  insert into public.audit_logs (actor_id, action, resource_type, resource_id) values ((select auth.uid()), 'organization.created', 'organization', new_id);
  return new_id;
end;
$$;

create function public.create_property_with_units(org_id uuid, property_name text, property_address text, property_state text, property_city text, property_lga text, unit_count integer)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_property uuid; n integer;
begin
  if not public.can_manage_org(org_id) then raise exception 'Not authorized'; end if;
  if unit_count < 1 or unit_count > 1000 then raise exception 'Invalid unit count'; end if;
  insert into public.properties (organization_id, name, address, state, city, lga, created_by)
  values (org_id, trim(property_name), trim(property_address), trim(property_state), trim(property_city), trim(property_lga), (select auth.uid()))
  returning id into new_property;
  for n in 1..unit_count loop
    insert into public.units (property_id, unit_number) values (new_property, 'Unit ' || n);
  end loop;
  insert into public.audit_logs (actor_id, action, resource_type, resource_id) values ((select auth.uid()), 'property.created', 'property', new_property);
  return new_property;
end;
$$;

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.properties enable row level security;
alter table public.units enable row level security;
alter table public.leases enable row level security;
alter table public.lease_tenants enable row level security;
alter table public.rent_invoices enable row level security;
alter table public.rent_payments enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles read own" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "profiles update own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "roles read own" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));
create policy "organizations members read" on public.organizations for select to authenticated using (public.is_org_member(id));
create policy "members read same organization" on public.organization_members for select to authenticated using (public.is_org_member(organization_id));
create policy "properties member read" on public.properties for select to authenticated using (public.is_org_member(organization_id));
create policy "properties manager insert" on public.properties for insert to authenticated with check (public.can_manage_org(organization_id) and created_by = (select auth.uid()));
create policy "properties manager update" on public.properties for update to authenticated using (public.can_manage_org(organization_id)) with check (public.can_manage_org(organization_id));
create policy "units visible to property org members" on public.units for select to authenticated using (exists (select 1 from public.properties p where p.id = property_id and public.is_org_member(p.organization_id)));
create policy "leases visible to org members or tenant" on public.leases for select to authenticated using (public.is_org_member(organization_id) or exists(select 1 from public.lease_tenants t where t.lease_id = id and t.tenant_id = (select auth.uid())));
create policy "lease tenants visible to related parties" on public.lease_tenants for select to authenticated using (tenant_id = (select auth.uid()) or exists(select 1 from public.leases l where l.id = lease_id and public.is_org_member(l.organization_id)));
create policy "invoices visible to related parties" on public.rent_invoices for select to authenticated using (exists(select 1 from public.leases l where l.id = lease_id and (public.is_org_member(l.organization_id) or exists(select 1 from public.lease_tenants t where t.lease_id = l.id and t.tenant_id = (select auth.uid())))));
create policy "payments visible to related parties" on public.rent_payments for select to authenticated using (exists(select 1 from public.rent_invoices i join public.leases l on l.id = i.lease_id where i.id = invoice_id and (public.is_org_member(l.organization_id) or exists(select 1 from public.lease_tenants t where t.lease_id = l.id and t.tenant_id = (select auth.uid())))));
create policy "audit logs visible to org owners" on public.audit_logs for select to authenticated using (exists(select 1 from public.organization_members m where m.user_id = (select auth.uid()) and m.role = 'owner' and m.organization_id = (metadata ->> 'organization_id')::uuid));

revoke all on function public.create_organization(text, public.organization_kind) from public;
revoke all on function public.create_property_with_units(uuid, text, text, text, text, text, integer) from public;
grant execute on function public.create_organization(text, public.organization_kind) to authenticated;
grant execute on function public.create_property_with_units(uuid, text, text, text, text, text, integer) to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.can_manage_org(uuid) to authenticated;

grant select, update on public.profiles to authenticated;
grant select on public.user_roles, public.organizations, public.organization_members, public.properties, public.units, public.leases, public.lease_tenants, public.rent_invoices, public.rent_payments, public.audit_logs to authenticated;
grant insert, update on public.properties to authenticated;

comment on table public.rent_payments is 'Payment status changes must be performed by trusted server operations after provider verification or authorized offline confirmation.';
comment on table public.audit_logs is 'Append-only audit history; inserts are restricted to trusted server-side operations and security-definer domain functions.';
