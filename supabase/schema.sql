create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 name text not null default '' check (length(name)<=40),
 data jsonb not null default '{}' check (pg_column_size(data)<200000),
 imported boolean not null default false);
create table public.answer_keys(kind text, ref text, answer text, points int not null, primary key(kind,ref));
create table public.events(
 user_id uuid references public.profiles on delete cascade,
 kind text, ref text, slot date default '2000-01-01',
 score int, at timestamptz not null default now(),
 primary key(user_id,kind,ref,slot));

alter table public.profiles enable row level security;
alter table public.answer_keys enable row level security;
alter table public.events enable row level security;
revoke all on public.profiles, public.answer_keys, public.events from anon, authenticated;
grant select, update(name,data) on public.profiles to authenticated;
grant select on public.events to authenticated;
create policy own_read on public.profiles for select using (auth.uid()=id);
create policy own_update on public.profiles for update using (auth.uid()=id) with check (auth.uid()=id);
create policy own_events on public.events for select using (auth.uid()=user_id);

create function public.new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,name) values(new.id, left(coalesce(new.raw_user_meta_data->>'name',''),40));
 return new;
end $$;
create trigger on_new_user after insert on auth.users for each row execute function public.new_user();

create function public.award(p_kind text, p_ref text, p_answer text default null) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); k public.answer_keys; today date:=(now() at time zone 'Asia/Almaty')::date; n int;
begin
 if u is null then raise exception 'auth'; end if;
 select * into k from public.answer_keys where kind=p_kind and ref=p_ref;
 if not found or p_kind in ('Q','D') then raise exception 'bad ref'; end if;
 if p_kind='E' then
  if (select count(*) from public.events where user_id=u and kind='L'
      and ref in (select g::text from generate_series(p_ref::int*6, p_ref::int*6+5) g))<6 then raise exception 'locked'; end if;
  select count(*) into n from public.answer_keys q
   where q.kind='Q' and q.ref like p_ref||'-%'
   and q.answer=(string_to_array(p_answer,','))[split_part(q.ref,'-',2)::int+1];
  if n>=8 then
   insert into public.events(user_id,kind,ref,score) values(u,'E',p_ref,n)
   on conflict (user_id,kind,ref,slot) do update set score=greatest(events.score,excluded.score);
  end if;
  return;
 end if;
 if k.answer is not null and k.answer is distinct from p_answer then return; end if;
 insert into public.events(user_id,kind,ref,slot)
  values(u,p_kind,p_ref,case when p_kind='P' then today else '2000-01-01' end) on conflict do nothing;
 if p_kind='L' then
  insert into public.events(user_id,kind,ref,slot) values(u,'D','day',today) on conflict do nothing;
 end if;
end $$;

create function public.import_local(p_items text[]) returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.profiles set imported=true where id=auth.uid() and not imported;
 if not found then return; end if;
 insert into public.events(user_id,kind,ref)
  select auth.uid(),kind,ref from public.answer_keys
  where kind in ('L','B','J') and kind||':'||ref = any(p_items) on conflict do nothing;
end $$;

create function public.get_me() returns json language sql security definer set search_path='' as $$
 select json_build_object('name',p.name,'data',p.data,
  'xp',(select coalesce(sum(k.points),0) from public.events e join public.answer_keys k using(kind,ref) where e.user_id=p.id),
  'events',(select coalesce(json_agg(json_build_object('kind',kind,'ref',ref,'score',score,
     'day',to_char(at at time zone 'Asia/Almaty','YYYY-MM-DD'))),'[]') from public.events where user_id=p.id))
 from public.profiles p where p.id=auth.uid()
$$;
revoke execute on function public.award, public.import_local, public.get_me from public, anon;
grant execute on function public.award, public.import_local, public.get_me to authenticated;

insert into public.answer_keys values
('L','0','1',10),
('L','1','1',10),
('L','2','1',10),
('L','3','2',10),
('L','4','0',10),
('L','5','1',10),
('L','6','1',10),
('L','7','1',10),
('L','8','2',10),
('L','9','1',10),
('L','10','1',10),
('L','11','1',10),
('P','P0-0','0',2),
('P','P0-1','1',2),
('P','P0-2','1',2),
('P','P1-0','0',2),
('P','P1-1','2',2),
('P','P1-2','1',2),
('P','P2-0','1',2),
('P','P2-1','0',2),
('P','P2-2','2',2),
('P','P3-0','1',2),
('P','P3-1','0',2),
('P','P3-2','1',2),
('P','P4-0','1',2),
('P','P4-1','1',2),
('P','P4-2','1',2),
('P','P5-0','1',2),
('P','P5-1','0',2),
('P','P5-2','2',2),
('P','P6-0','1',2),
('P','P6-1','0',2),
('P','P6-2','1',2),
('P','P7-0','0',2),
('P','P7-1','2',2),
('P','P7-2','1',2),
('P','P8-0','1',2),
('P','P8-1','0',2),
('P','P8-2','2',2),
('P','P9-0','1',2),
('P','P9-1','0',2),
('P','P9-2','1',2),
('P','P10-0','2',2),
('P','P10-1','0',2),
('P','P10-2','1',2),
('P','P11-0','1',2),
('P','P11-1','1',2),
('P','P11-2','1',2),
('P','L0','1',2),
('P','L1','1',2),
('P','L2','1',2),
('P','L3','2',2),
('P','L4','0',2),
('P','L5','1',2),
('P','L6','1',2),
('P','L7','1',2),
('P','L8','2',2),
('P','L9','1',2),
('P','L10','1',2),
('P','L11','1',2),
('B','0',null,5),
('B','1',null,5),
('B','2',null,5),
('B','3',null,5),
('B','4',null,5),
('B','5',null,5),
('B','6',null,5),
('B','7',null,5),
('B','8',null,5),
('B','9',null,5),
('B','10',null,5),
('B','11',null,5),
('J','calc',null,30),
('J','guess',null,30),
('J','bot',null,30),
('E','0',null,50),
('Q','0-0','1',0),
('Q','0-1','0',0),
('Q','0-2','1',0),
('Q','0-3','1',0),
('Q','0-4','0',0),
('Q','0-5','1',0),
('Q','0-6','1',0),
('Q','0-7','0',0),
('Q','0-8','1',0),
('Q','0-9','1',0),
('E','1',null,50),
('Q','1-0','0',0),
('Q','1-1','0',0),
('Q','1-2','1',0),
('Q','1-3','1',0),
('Q','1-4','1',0),
('Q','1-5','1',0),
('Q','1-6','1',0),
('Q','1-7','0',0),
('Q','1-8','2',0),
('Q','1-9','0',0),
('D','day',null,0)
on conflict (kind,ref) do update set answer=excluded.answer, points=excluded.points;
