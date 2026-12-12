begin;
create table public.campus_notes (
 id uuid primary key default gen_random_uuid(),
 board text not null check (length(board) between 1 and 160),
 nickname text not null check (length(trim(nickname)) between 1 and 24),
 message text not null check (length(trim(message)) between 1 and 500),
 created_at timestamptz not null default now(),
 approved boolean not null default false,
 reply text check (length(reply)<=2000),
 visitor_hash text not null
);
create index campus_board_order on public.campus_notes(board,approved,created_at desc,id desc);
create index campus_throttle on public.campus_notes(visitor_hash,created_at desc);
create table public.campus_likes (
 note_id uuid references public.campus_notes(id) on delete cascade,
 visitor_hash text not null,
 primary key(note_id,visitor_hash)
);
alter table public.campus_notes enable row level security;
alter table public.campus_likes enable row level security;
revoke all on public.campus_notes, public.campus_likes from public, anon, authenticated;
grant select,insert on public.campus_notes, public.campus_likes to service_role;

create function public.campus_write(b text, visitor text, nick text, msg text, liked uuid)
returns text language plpgsql security invoker set search_path = '' as $$
begin
 if liked is not null then
   insert into public.campus_likes(note_id,visitor_hash)
     select id,visitor from public.campus_notes where id=liked and board=b and approved
     on conflict do nothing;
   if found then return 'added'; end if;
   return 'unchanged';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(visitor,0));
 if exists(select 1 from public.campus_notes where visitor_hash=visitor and
   (created_at>now()-interval '60 seconds' or
   (message=msg and created_at>now()-interval '1 day'))) then
   return 'limited';
 end if;
 insert into public.campus_notes(board,nickname,message,visitor_hash) values(b,nick,msg,visitor);
 return 'pending';
end;
$$;
revoke all on function public.campus_write(text,text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.campus_write(text,text,text,text,uuid) to service_role;
commit;
