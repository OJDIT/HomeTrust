create function public.create_lease(
  org_id uuid,
  target_unit uuid,
  lease_rent_kobo bigint,
  lease_billing_cycle public.billing_cycle,
  lease_start_date date,
  lease_end_date date,
  lease_due_day smallint
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_lease uuid;
begin
  if not public.can_manage_org(org_id) then raise exception 'Not authorized'; end if;
  if lease_rent_kobo <= 0 or lease_due_day < 1 or lease_due_day > 28 then raise exception 'Invalid lease terms'; end if;
  if lease_end_date is not null and lease_end_date < lease_start_date then raise exception 'Invalid lease dates'; end if;
  if not exists (
    select 1 from public.units u join public.properties p on p.id = u.property_id
    where u.id = target_unit and p.organization_id = org_id
  ) then raise exception 'Unit does not belong to this organization'; end if;
  if exists (
    select 1 from public.leases l where l.unit_id = target_unit and l.status in ('draft', 'active')
      and (l.end_date is null or l.end_date >= lease_start_date)
      and (lease_end_date is null or l.start_date <= lease_end_date)
  ) then raise exception 'Lease dates overlap another draft or active lease'; end if;
  insert into public.leases (organization_id, unit_id, rent_kobo, billing_cycle, start_date, end_date, due_day, created_by)
  values (org_id, target_unit, lease_rent_kobo, lease_billing_cycle, lease_start_date, lease_end_date, lease_due_day, (select auth.uid()))
  returning id into new_lease;
  insert into public.audit_logs (actor_id, action, resource_type, resource_id, metadata)
  values ((select auth.uid()), 'lease.created', 'lease', new_lease, jsonb_build_object('organization_id', org_id));
  return new_lease;
end;
$$;

revoke all on function public.create_lease(uuid, uuid, bigint, public.billing_cycle, date, date, smallint) from public;
grant execute on function public.create_lease(uuid, uuid, bigint, public.billing_cycle, date, date, smallint) to authenticated;
grant select on public.leases to authenticated;

comment on function public.create_lease(uuid, uuid, bigint, public.billing_cycle, date, date, smallint) is 'Creates a draft lease after checking organization access, unit ownership, and date overlap. Invoice generation is a separate future operation.';
