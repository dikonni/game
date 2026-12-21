import {createClient} from '@supabase/supabase-js';
const cfg=(window as any).QADAM;
export const db=createClient(cfg.url,cfg.key);
export const RANKS=['Жаңадан бастаушы','Зерттеуші','Бағдарламашы','Сарапшы','Информатика шебері'];
export const WORLDS=[['АҚПАРАТ ӘЛЕМІ','Ақпаратты жина!'],['КОМПЬЮТЕР ӘЛЕМІ','Құрылғыларды анықта!'],['ОПЕРАЦИЯЛЫҚ ЖҮЙЕ','Жүйені қалпына келтір!'],['АЛГОРИТМ ӘЛЕМІ','Дұрыс жолды тап!'],['PYTHON ӘЛЕМІ','Роботты іске қос!']];
export const lvl=(s:number)=>Math.min(4,Math.floor(s/7));
let ctx:AudioContext,vol=.5,timer:any,step=0;
export const getVol=()=>vol,setVol=(v:number)=>{vol=v};
export function unlock(){ctx??=new AudioContext();ctx.resume()}
addEventListener('pointerdown',unlock);
function tone(f:number,at:number,len:number,g:number){if(!ctx||!vol)return;const o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime+at;o.frequency.value=f;a.gain.setValueAtTime(g*vol,t);a.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(a).connect(ctx.destination);o.start(t);o.stop(t+len)}
const seq=(n:number[],gap:number)=>n.forEach((f,i)=>tone(f,i*gap,gap*1.5,.25));
export const beep=(ok:boolean)=>seq(ok?[523,659,784]:[220,165],.12);
export const portal=()=>seq([262,330,392,523,659,784,1047],.08);
export const fanfare=()=>seq([523,523,523,659,784,659,784,1047],.22);
export function music(){unlock();timer??=setInterval(()=>tone([196,247,294,392,330,262,294,247][step++%8],0,.6,.07),450)}
