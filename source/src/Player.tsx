import {useEffect,useState} from 'react';import {db,beep,unlock,lvl,RANKS,WORLDS} from './lib';
export default function Player(){
 const [me,setMe]=useState<any>(()=>{const m=JSON.parse(localStorage.getItem('qadam-me')||'null'),r=new URLSearchParams(location.search).get('room');return m&&(!r||r===m.room)?m:null});
 const [code,setCode]=useState(new URLSearchParams(location.search).get('room')??''),[name,setName]=useState(''),[grp,setGrp]=useState('');
 const [p,setP]=useState<any>(),[status,setStatus]=useState('lobby'),[list,setList]=useState<any[]>([]),[q,setQ]=useState<any>(),[pick,setPick]=useState<number|null>(null),[fb,setFb]=useState<any>(),[busy,setBusy]=useState(false);
 async function join(){setBusy(true);const {data,error}=await db.rpc('join_room',{rid:code.trim().toUpperCase(),nm:name,g:grp});setBusy(false);if(error)return alert(error.message);
  localStorage.setItem('qadam-me',JSON.stringify(data));history.replaceState(null,'','/participant');setMe(data)}
 async function load(){const [r,l]=await Promise.all([db.from('rooms').select().eq('id',me.room).single(),db.from('players').select().eq('room_id',me.room)]);
  if(r.data)setStatus(r.data.status);const mine=l.data?.find(x=>x.id===me.id);if(mine){setP(mine);setList(l.data!)}
  const {data}=await db.rpc('get_question',{pid:me.id,k:me.key});setQ(data)}
 useEffect(()=>{if(!me)return;load();const ch=db.channel('room-'+me.room,{config:{presence:{key:me.id}}});
  ch.on('presence',{event:'sync'},()=>{}).subscribe(s=>{if(s==='SUBSCRIBED')ch.track({})});
  const t=setInterval(load,1500);return()=>{clearInterval(t);db.removeChannel(ch)}},[me]);
 async function send(){unlock();setBusy(true);const {data,error}=await db.rpc('answer',{pid:me.id,k:me.key,qn:q.n,choice:pick});setBusy(false);if(error)return alert(error.message);
  if(data){setFb(data);beep(data.ok);setPick(null)}load()}
 const wrap='max-w-md mx-auto p-4 flex flex-col gap-3';
 if(!me)return <div className={wrap}><h1 className="text-4xl font-black">QADAM</h1>
  <input placeholder="Бөлме коды" value={code} onChange={e=>setCode(e.target.value)}/><input placeholder="Аты-жөніңіз" value={name} onChange={e=>setName(e.target.value)}/><input placeholder="Колледж тобы" value={grp} onChange={e=>setGrp(e.target.value)}/>
  <button className="btn" disabled={busy||!code||!name||!grp} onClick={join}>Ойынға қосылу</button></div>;
 const place=p?1+list.filter(x=>x.score>p.score).length:0;
 return <div className={wrap}>
  <div className="panel"><b>{p?.name}</b><p>Ұпай (XP): <b className="text-amber-300 text-2xl">{p?.score??0}</b></p><p>Орныңыз: {place} / {list.length}</p><p>{WORLDS[lvl(p?.solved??0)][0]}, {RANKS[lvl(p?.solved??0)]}</p>
   <div className="flex gap-1 mt-2">{[1,2,3,4,5,6,7].map(n=><i key={n} className={'h-3 flex-1 rounded '+(n<=(p?.finished_at?7:(p?.solved??0)%7)?'bg-amber-300':'bg-white/20')}/>)}</div></div>
  {fb&&<div className="panel">{fb.ok?`✅ Дұрыс! +${fb.pts} XP`:'❌ Қате. Қайта көріңіз.'}<p>{fb.hint}</p>{fb.ok&&[3,6].includes(p?.solved%7)&&<b>🚩 Бақылау пункті! Прогресс сақталды.</b>}{fb.ok&&p?.solved%7===0&&<b>⭐ Деңгей аяқталды! Жаңа дәреже: {RANKS[lvl(p.solved)]}</b>}</div>}
  {p?.finished_at?<div className="panel text-center text-2xl">🏆 Саяхат аяқталды!<br/>Орныңыз: {place}<br/>Нәтиже: {p.score} XP<br/>Деңгейлер: 5/5</div>
  :q&&status==='playing'?<><h2 className="font-black text-xl">{WORLDS[lvl(q.n-1)][1]} {(q.n-1)%7+1}/7</h2><p>{q.q}</p>{q.code&&<pre className="panel">{q.code}</pre>}
    {q.opts.map((o:string,i:number)=><button key={i} onClick={()=>setPick(i)} className={'panel text-left '+(pick===i?'!bg-violet-600':'')}>{'ABCD'[i]}) {o}</button>)}
    <button className="btn" disabled={pick===null||busy} onClick={send}>Жауапты жіберу</button></>
  :<div className="panel"><b>Күте тұрыңыз…</b><p>Дильназ ережені түсіндіреді. Әр дұрыс жауап: 100 XP (15 секунд ішінде +20). Қатеден кейін: 50 XP. Қате жауапқа ұпай жоқ. 7 сұрақтан кейін +300 XP.</p></div>}
 </div>}
