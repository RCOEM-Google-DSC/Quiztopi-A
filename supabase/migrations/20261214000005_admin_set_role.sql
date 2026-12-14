-- 20261214000005: role management for the admin UI (admin_set_role RPC).
--
-- Only current admins may change roles, and nobody may change their own role
-- (prevents accidental self-demotion and admin lockout).
-- This is the backend piece that lets an admin dashboard create/promote admins;
-- until now that required raw SQL.

create or replace function public.admin_set_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;

  if target_user_id = (select auth.uid()) then
    raise exception 'cannot change own role';
  end if;

  if new_role not in ('player', 'admin') then
    raise exception 'invalid role';
  end if;

  update public.profiles
     set role = new_role
   where id = target_user_id;

  if not found then
    raise exception 'user not found';
  end if;
end;
$$;

revoke all on function public.admin_set_role(uuid, text) from public, anon;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
