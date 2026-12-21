-- schema.sql-ден кейін бір рет орындаңыз (ойын жүріп тұрмаған кезде)
update questions set n=n+28;
insert into questions values
(1,'1 байтта неше бит бар?',null,array['4','8','16','1024'],1,'1 байт = 8 бит.'),
(2,'1 Кбайт неше байтқа тең?',null,array['100','1000','1024','2048'],2,'1 Кбайт = 1024 байт.'),
(3,'Компьютер ақпаратты қандай кодпен өңдейді?',null,array['Екілік','Ондық','Сегіздік','Рим'],0,'Тек 0 мен 1 қолданылады.'),
(4,'Екілік 101 саны ондық жүйеде нешеге тең?',null,array['3','4','6','5'],3,'4 + 0 + 1 = 5.'),
(5,'Ақпаратты көру арқылы қабылдау қалай аталады?',null,array['Аудиалды','Визуалды','Тактильді','Дәмдік'],1,'Визуалды — көру арқылы.'),
(6,'Қайсысы ақпарат тасымалдаушы?',null,array['Флеш-жад','Монитор','Пернетақта','Желдеткіш'],0,'Флеш-жад деректерді сақтайды.'),
(7,'Ақпараттың ең кіші өлшем бірлігі қандай?',null,array['Байт','Пиксель','Бит','Герц'],2,'Бит: 0 немесе 1.'),
(8,'Компьютердің «миы» қайсы?',null,array['Монитор','Процессор','Принтер','Қорек блогы'],1,'Процессор командаларды орындайды.'),
(9,'Қайсысы енгізу құрылғысы?',null,array['Принтер','Динамик','Пернетақта','Проектор'],2,'Пернетақта деректерді енгізеді.'),
(10,'Қайсысы шығару құрылғысы?',null,array['Монитор','Тінтуір','Сканер','Микрофон'],0,'Монитор нәтижені көрсетеді.'),
(11,'Қуат өшкенде деректері жоғалатын жад қайсы?',null,array['SSD','HDD','ROM','RAM'],3,'RAM — жедел жад.'),
(12,'Бөліктерді өзара байланыстыратын плата қайсы?',null,array['Бейнекарта','Аналық плата','Дыбыс картасы','Желі картасы'],1,'Барлық бөлік аналық платаға қосылады.'),
(13,'Қағаздағы суретті компьютерге енгізетін құрылғы?',null,array['Сканер','Плоттер','Принтер','Колонка'],0,'Сканер бейнені цифрлайды.'),
(14,'Қайсысы ұзақ мерзімді жад?',null,array['Кэш','Регистр','SSD','RAM'],2,'SSD қуатсыз да сақтайды.'),
(15,'Қайсысы операциялық жүйе?',null,array['Word','Linux','Chrome','Paint'],1,'Linux — операциялық жүйе.'),
(16,'Көшіру пернелер тіркесі (Windows)?',null,array['Ctrl+V','Ctrl+X','Ctrl+C','Ctrl+Z'],2,'Ctrl+C көшіреді.'),
(17,'Соңғы әрекетті болдырмау тіркесі?',null,array['Ctrl+Z','Ctrl+S','Ctrl+A','Ctrl+P'],0,'Ctrl+Z әрекетті қайтарады.'),
(18,'Windows-та жойылған файл әдетте қайда түседі?',null,array['Жұмыс үстелі','Жүктеулер','Құжаттар','Себет'],3,'Себеттен қалпына келтіруге болады.'),
(19,'Тапсырмалар диспетчерін ашатын тіркес?',null,array['Alt+F4','Ctrl+Shift+Esc','Ctrl+P','Win+E'],1,'Ctrl+Shift+Esc.'),
(20,'Файл кеңейтімі нені білдіреді?',null,array['Файл түрін','Файл авторын','Файл орнын','Файл құпиясөзін'],0,'Мысалы, .txt — мәтін.'),
(21,'ОЖ-нің негізгі қызметі қандай?',null,array['Тек сурет салу','Тек есеп шығару','Ресурстарды басқару','Тек интернет ашу'],2,'ОЖ аппарат пен бағдарламаларды басқарады.'),
(22,'Алгоритм дегеніміз не?',null,array['Компьютер бөлігі','Әрекеттердің реттелген тізбегі','Файл түрі','Желі атауы'],1,'Мақсатқа жеткізетін қадамдар.'),
(23,'Блок-схемада шарт қандай фигурамен белгіленеді?',null,array['Тіктөртбұрыш','Овал','Параллелограмм','Ромб'],3,'Ромб — шарт.'),
(24,'Қадамдары бірінен соң бірі орындалатын алгоритм?',null,array['Сызықтық','Тармақталған','Циклдік','Рекурсивті'],0,'Сызықтық алгоритм.'),
(25,'Әрекетті қайталайтын құрылым қайсы?',null,array['Шарт','Айнымалы','Цикл','Түсініктеме'],2,'Цикл қайталайды.'),
(26,'x = 2, үш рет x = x * 2. x нешеге тең?',null,array['8','16','12','6'],1,'2, 4, 8, 16.'),
(27,'Блок-схемада басы мен соңы қалай белгіленеді?',null,array['Овал','Ромб','Тіктөртбұрыш','Алтыбұрыш'],0,'Овал — басы мен соңы.'),
(28,'Шай демдеудің дұрыс реті: 1) құю 2) су қайнату 3) шай салу',null,array['1-2-3','3-1-2','2-3-1','1-3-2'],2,'Қайнату, салу, құю.');

create or replace function answer(pid uuid,k uuid,qn int,choice int) returns json language plpgsql security definer set search_path=public as $$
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
if qn%7=0 then pts:=pts+300;end if;
update players set score=score+pts,solved=qn,answered=answered+case when pk.tried then 0 else 1 end,finished_at=case when qn=(select max(n) from questions) then now() end where id=pid;
update player_keys set tried=false,q_since=now() where player_id=pid;
return json_build_object('ok',true,'pts',pts,'hint',q.hint);end$$;
