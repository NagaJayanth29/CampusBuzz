-- Allow signup metadata to set profile role (student | admin)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, department, year)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    case
      when coalesce(new.raw_user_meta_data->>'role', 'student') = 'admin'
        then 'admin'::public.user_role
      else 'student'::public.user_role
    end,
    new.raw_user_meta_data->>'department',
    new.raw_user_meta_data->>'year'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
