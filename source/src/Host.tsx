import {useEffect,useRef,useState} from 'react';import {QRCodeSVG} from 'qrcode.react';import {db,beep,portal,fanfare,music,getVol,setVol,lvl,RANKS,WORLDS} from './lib';import Scene from './Scene';
const RULES=`Сәлем, достар! QADAM виртуалды әлеміне қош келдіңдер!
Менің атым — Дильназ. Мен бүгін сендердің ойын жолсеріктерің боламын.
Бүгін біз бес түрлі виртуалды әлемді аралаймыз.
Әр әлемде бес деңгей бар. Әр деңгейде жеті сұрақтан беріледі.
Сендер сұрақтарға телефон арқылы жауап бересіңдер.
Әр дұрыс жауап үшін ұпай жинайсыңдар. Қате жауап үшін ұпай берілмейді.
Барлық қатысушының ұпайы проектор экранында көрсетіліп отырады. Өз телефондарыңнан да жеке ұпайларыңды көре аласыңдар.
Әр деңгейді аяқтаған сайын нәтижелер есептеледі.
Барлық әлемнен өтіп, ең көп ұпай жинаған қатысушы жеңімпаз атанады.
Ендеше, дайын болсаңдар, саяхатымызды бастайық!`;
export default function Host(){
 const [room,setRoom]=useState<any>(()=>JSON.parse(localStorage.getItem('qadam-host')||'null'));
 const [info,setInfo]=useState<any>({status:'lobby'}),[players,setPlayers]=useState<any[]>([]),[online,setOnline]=useState<string[]>([]);
 const [text,setText]=useState(''),[talking,setTalking]=useState(false),[voice,setVoice]=useState(true),[now,setNow]=useState(Date.now());
 const [end,setEnd]=useState(false),[happy,setHappy]=useState(false),[volume,setV]=useState(getVol()),total=useRef(0),audio=useRef<HTMLAudioElement|null>(null);
 function say(t:string,file?:string,v=voice){setText(t);speechSynthesis.cancel();audio.current?.pause();setTalking(false);if(!v)return;
  const kk=speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith('kk'));
  if(kk){const u=new SpeechSynthesisUtterance(t);u.voice=kk;u.lang='kk-KZ';u.volume=getVol();u.onstart=()=>setTalking(true);u.onend=()=>setTalking(false);speechSynthesis.speak(u)}
  else if(file){const a=audio.current=new Audio(file);a.volume=getVol();a.onplay=()=>setTalking(true);a.onended=()=>setTalking(false);a.play().catch(()=>setText(t+'\n(Қазақша дауыс табылмады)'))}}
 async function create(){const {data,error}=await db.rpc('create_room');if(error)return alert(error.message);localStorage.setItem('qadam-host',JSON.stringify(data));setRoom(data)}
 async function load(){const [r,p]=await Promise.all([db.from('rooms').select().eq('id',room.id).single(),db.from('players').select().eq('room_id',room.id).order('joined_at')]);
  if(r.data)setInfo(r.data);if(p.data){const s=p.data.reduce((a,x)=>a+x.solved,0);if(s>total.current){beep(true);setHappy(true);setTimeout(()=>setHappy(false),2000)}total.current=s;setPlayers(p.data)}}
 useEffect(()=>{if(!room)return;load();const ch=db.channel('room-'+room.id);
  ch.on('postgres_changes',{event:'*',schema:'public',table:'players',filter:'room_id=eq.'+room.id},load)
   .on('postgres_changes',{event:'*',schema:'public',table:'rooms',filter:'id=eq.'+room.id},load)
   .on('presence',{event:'sync'},()=>setOnline(Object.keys(ch.presenceState()))).subscribe();
  const t=setInterval(()=>setNow(Date.now()),250);return()=>{db.removeChannel(ch);clearInterval(t)}},[room]);
 const status=(s:string)=>db.rpc('set_status',{rid:room.id,k:room.key,s}).then(load);
 const ranked=[...players].sort((a,b)=>b.score-a.score||String(a.finished_at??'9').localeCompare(String(b.finished_at??'9')));
 const count=info.started_at?Math.ceil((Date.parse(info.started_at)-now)/1000):0;
 const done=end||(players.length>0&&players.every(p=>p.finished_at));
 const world=lvl(Math.max(0,...players.map(p=>p.solved)));
 useEffect(()=>{if(info.status==='playing'){portal();say(`${world?'Портал ашылды!':'Ойын басталды!'} ${WORLDS[world][0]}. Миссия: ${WORLDS[world][1]}`,world?undefined:'/start.mp3')}},[info.status,world]);
 useEffect(()=>{if(done&&ranked[0]){fanfare();say(`Құттықтаймыз! Жеңімпаз — ${ranked[0].name}!`)}},[done]);
 if(!room)return <div className="h-screen grid place-content-center text-center gap-6"><h1 className="text-8xl font-black">QADAM</h1><p className="text-2xl">БІЛІМІҢДІ ОЙЫН АРҚЫЛЫ ДӘЛЕЛДЕ!</p><button className="btn" onClick={()=>{music();create()}}>Ойын бөлмесін ашу</button></div>;
 const url=`${location.origin}/join?room=${room.id}`;
 const isPublic=location.protocol==='https:'&&!/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
 return <div className="fixed inset-0"><Scene players={players} online={online} talking={talking} world={world} happy={happy||done} winner={done?ranked[0]?.id:null}/>
  <div className="absolute top-3 left-3 panel"><h1 className="text-3xl font-black">QADAM</h1><p>{WORLDS[world][0]}, 1-деңгей</p><p>Қатысушылар: {players.length}</p>
   <button className="underline" onClick={()=>{localStorage.removeItem('qadam-host');location.reload()}}>Жаңа бөлме</button></div>
  <div className="absolute top-3 right-3 panel w-96 max-h-[70vh] overflow-auto">
   {info.status!=='playing'?<div className="text-center">{isPublic?<QRCodeSVG value={url} size={300} marginSize={2} className="mx-auto"/>:<p>QR код тек жарияланған https сайтта көрсетіледі.</p>}<p className="text-4xl font-black mt-2">{room.id}</p></div>
   :<ol><b className="text-2xl">{done?'Жеңімпаздар':'Көшбасшылар'}</b>{ranked.map((p,i)=><li key={p.id} className="text-xl py-1">{['🥇','🥈','🥉'][i]??i+1+'.'} {p.name} <b className="float-right">{p.score}</b>
     <div className="text-sm opacity-80">Жауап: {p.answered}, дұрыс: {p.solved}/35, {RANKS[lvl(p.solved)]}</div></li>)}</ol>}</div>
  {done&&<div className="absolute left-1/4 right-1/4 top-6 panel text-center"><h2 className="text-4xl font-black">Ойын қорытындысы</h2>
   <div className="flex items-end justify-center gap-3 my-3">{[1,0,2].map(i=>ranked[i]&&<div key={i} className="flex-1"><div className="text-2xl">{ranked[i].name}</div><div className="bg-amber-300 text-slate-900 font-black text-4xl rounded-t-xl" style={{height:[130,95,70][i]}}>{['🥇','🥈','🥉'][i]}</div></div>)}</div>
   <div className="max-h-40 overflow-auto">{ranked.map((p,i)=><p key={p.id}>{i+1}. {p.name}: {p.score} XP, деңгей: {Math.floor(p.solved/7)}/5</p>)}</div></div>}
  {count>0&&info.status==='playing'&&<div className="absolute inset-0 grid place-content-center text-[14rem] font-black text-amber-300">{Math.min(count,3)}</div>}
  <div className="absolute bottom-3 inset-x-3 panel flex gap-4 items-center">
   <p className="flex-1 text-xl whitespace-pre-line max-h-40 overflow-auto">{text||'Телефонмен QR кодты сканерлеңдер.'}</p>
   {info.status==='lobby'&&<button className="btn" disabled={!players.length} onClick={()=>{say(RULES,'/rules.mp3');status('rules')}}>Ережені тыңдау</button>}
   {info.status==='rules'&&<button className="btn" onClick={()=>status('playing')}>Ойынға дайынбыз!</button>}
   <button onClick={music}>🎵 Музыка</button><input type="range" min="0" max="1" step=".1" value={volume} aria-label="Дыбыс деңгейі" style={{width:100,padding:0}} onChange={e=>{setVol(+e.target.value);setV(+e.target.value)}}/>
   {info.status==='playing'&&!end&&<button onClick={()=>setEnd(true)}>🏁 Қорытынды</button>}
   <button onClick={()=>say(text||RULES,info.status==='playing'?undefined:'/rules.mp3')}>🔁 Қайталау</button>
   <button onClick={()=>{setVoice(!voice);if(voice){speechSynthesis.cancel();audio.current?.pause();setTalking(false)}}}>{voice?'🔊 Дауыс қосулы':'🔇 Өшірулі'}</button>
  </div></div>}
