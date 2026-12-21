create table rooms(id text primary key,status text not null default 'lobby',started_at timestamptz);
create table host_keys(room_id text primary key references rooms on delete cascade,key uuid not null default gen_random_uuid());
create table players(id uuid primary key default gen_random_uuid(),room_id text not null references rooms on delete cascade,name text not null,grp text not null,score int not null default 0,solved int not null default 0,answered int not null default 0,finished_at timestamptz,joined_at timestamptz default now());
create table player_keys(player_id uuid primary key references players on delete cascade,key uuid not null default gen_random_uuid(),tried boolean not null default false,q_since timestamptz);
create table questions(n int primary key,q text,code text,opts text[],correct int,hint text);
alter table rooms enable row level security;alter table host_keys enable row level security;alter table players enable row level security;alter table player_keys enable row level security;alter table questions enable row level security;
create policy r on rooms for select using(true);
create policy p on players for select using(true);
alter publication supabase_realtime add table rooms,players;

create function create_room() returns json language plpgsql security definer set search_path=public as $$
declare c text:=upper(substr(md5(gen_random_uuid()::text),1,6));k uuid;
begin insert into rooms(id) values(c);insert into host_keys(room_id) values(c) returning key into k;return json_build_object('id',c,'key',k);end$$;

create function set_status(rid text,k uuid,s text) returns void language plpgsql security definer set search_path=public as $$
begin
if not exists(select 1 from host_keys where room_id=rid and key=k) then raise exception 'forbidden';end if;
if s='rules' then update rooms set status=s where id=rid and status='lobby';
elsif s='playing' then update rooms set status=s,started_at=now()+interval '4 seconds' where id=rid and status='rules';end if;end$$;

create function join_room(rid text,nm text,g text) returns json language plpgsql security definer set search_path=public as $$
declare p uuid;k uuid;
begin
if length(trim(nm))<2 or length(trim(g))<1 then raise exception 'Аты-жөні мен тобын жазыңыз';end if;
if not exists(select 1 from rooms where id=rid) then raise exception 'Бөлме табылмады';end if;
insert into players(room_id,name,grp) values(rid,left(trim(nm),60),left(trim(g),30)) returning id into p;
insert into player_keys(player_id) values(p) returning key into k;
return json_build_object('id',p,'key',k,'room',rid);end$$;

create function get_question(pid uuid,k uuid) returns json language sql security definer set search_path=public as $$
select json_build_object('n',q.n,'q',q.q,'code',q.code,'opts',q.opts) from players p
join player_keys pk on pk.player_id=p.id and pk.key=k join rooms r on r.id=p.room_id
join questions q on q.n=p.solved+1 where p.id=pid and r.status='playing' and now()>=r.started_at$$;

create function answer(pid uuid,k uuid,qn int,choice int) returns json language plpgsql security definer set search_path=public as $$
declare pk player_keys;p players;r rooms;q questions;pts int;
begin
select * into pk from player_keys where player_id=pid and key=k for update;
if not found then raise exception 'forbidden';end if;
select * into p from players where id=pid;select * into r from rooms where id=p.room_id;
if r.status<>'playing' or now()<r.started_at or qn<>p.solved+1 then return null;end if;
select * into q from questions where n=qn;if not found then return null;end if;
if choice<>q.correct then
 update player_keys set tried=true where player_id=pid;
 if not pk.tried then update players set answered=answered+1 where id=pid;end if;
 return json_build_object('ok',false,'hint',q.hint);end if;
pts:=case when pk.tried then 50 when now()-coalesce(pk.q_since,r.started_at)<interval '15 seconds' then 120 else 100 end;
if qn=7 then pts:=pts+200;end if;
update players set score=score+pts,solved=qn,answered=answered+case when pk.tried then 0 else 1 end,finished_at=case when qn=7 then now() end where id=pid;
update player_keys set tried=false,q_since=now() where player_id=pid;
return json_build_object('ok',true,'pts',pts,'hint',q.hint);end$$;

insert into questions values
(1,'Бағдарлама экранға не шығарады?',E'a = 5\nb = 3\nprint(a + b)',array['53','8','2','15'],1,'Екі бүтін сан қосылады: 5 + 3 = 8.'),
(2,'Экранға мәтін шығаратын функция қайсы?',null,array['input()','len()','print()','int()'],2,'print() мәнді экранға шығарады.'),
(3,'Нәтижесі қандай?','print("5" + "3")',array['8','53','15','Қате'],1,'Жолдар қосылғанда тізбектеле жалғанады.'),
(4,'Нәтижесі қандай?','print(7 // 2)',array['3.5','4','3','1'],2,'// бүтін бөлуді орындайды.'),
(5,'Нәтижесі қандай?','print(10 % 3)',array['1','3','0','7'],0,'% қалдықты табады.'),
(6,'x айнымалысының типі қандай?','x = 3.14',array['int','str','bool','float'],3,'Бөлшек сан float типіне жатады.'),
(7,'Неше сан шығады?',E'for i in range(4):\n    print(i)',array['3','4','5','1'],1,'range(4): 0, 1, 2, 3.');
