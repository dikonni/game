import {Canvas,useFrame} from '@react-three/fiber';import {Html,Stars,Float,Sparkles} from '@react-three/drei';import {useRef} from 'react';import * as THREE from 'three';
const V=({p,s,c,e}:any)=><mesh position={p}><boxGeometry args={s}/><meshStandardMaterial color={c} emissive={e??'#000'}/></mesh>;
const Ball=({p,r,c}:any)=><mesh position={p}><sphereGeometry args={[r,24,24]}/><meshStandardMaterial color={c}/></mesh>;
function Avatar({p,x,i,online,win}:any){const g=useRef<THREE.Group>(null!),born=useRef(0);
 useFrame(({clock},d)=>{born.current=Math.min(1,born.current+d);const z=-p.solved*.6,moving=Math.abs(g.current.position.z-z)>.05;
  g.current.position.z=THREE.MathUtils.damp(g.current.position.z,z,3,d);
  g.current.position.y=(1-born.current)*5+(moving||p.finished_at||win?Math.abs(Math.sin(clock.elapsedTime*8))*.4:0);});
 const c=online?`hsl(${(i*137)%360},80%,60%)`:'#777';
 return <group ref={g} position={[x,5,0]}><V p={[0,.5,0]} s={[.5,.7,.35]} c={c}/><Ball p={[0,1.15,0]} r={.28} c="#f1c7a3"/><V p={[0,1.4,0]} s={[.5,.15,.45]} c={c}/>
  {win&&<group position={[0,1.65,0]}><mesh><cylinderGeometry args={[.3,.22,.25,6,1,true]}/><meshStandardMaterial color="#ffc94a" emissive="#a66f00" side={2}/></mesh><Sparkles count={60} scale={3} size={8} color="#ffc94a"/></group>}
  {p.solved>0&&<Sparkles key={p.solved} count={20} scale={2} size={5} color="#ffc94a" position={[0,1,0]}/>}
  <Html center position={[0,2+(i%2)*.55,0]} style={{whiteSpace:'nowrap',textAlign:'center',fontWeight:700}}><div className="panel" style={{padding:'2px 8px'}}>{p.name}<br/><span style={{color:'#ffc94a'}}>{p.score} XP</span></div></Html></group>}
const LOOK=[['#06283d','#1b6f8a'],['#1a1440','#35256e'],['#0b2b2a','#1f6b54'],['#2b1638','#7a3b7a'],['#0b1440','#2c4aa8']];
function Props({w,x}:any){return <>{[-1,1].map(s=>[0,1,2].map(i=><Float key={s+'-'+i} speed={3} rotationIntensity={w===3?0:1}><mesh position={[s*(x+2),2,-5-i*7]}>
 {w===0?<octahedronGeometry args={[1]}/>:w===1?<boxGeometry args={[2,1.4,.3]}/>:w===2?<torusGeometry args={[.8,.3,8,8]}/>:w===3?<coneGeometry args={[1,2,4]}/>:<torusKnotGeometry args={[.6,.2]}/>}
 <meshStandardMaterial color="#4fd8ff" emissive="#123a66"/></mesh></Float>))}</>}
function Dilnaz({talking,happy}:any){const eyes=useRef<THREE.Group>(null!),brows=useRef<THREE.Group>(null!),m=useRef<THREE.Mesh>(null!),arm=useRef<THREE.Group>(null!);
 useFrame(({clock})=>{const t=clock.elapsedTime;m.current.scale.y=talking?1+Math.abs(Math.sin(t*12))*3:1;eyes.current.scale.y=t%4<.12?.1:1;brows.current.position.y=happy?.05:talking?Math.sin(t*2)*.025:0;arm.current.rotation.z=happy?2.6+Math.sin(t*8)*.3:talking?1+Math.sin(t*3)*.6:.2});
 return <group position={[-5,0,1]} rotation={[0,.3,0]} scale={1.6}>
  <V p={[0,.7,0]} s={[.8,1.2,.45]} c="#6b6b73"/><V p={[0,1.05,.23]} s={[.22,.5,.02]} c="#fff"/>
  <Ball p={[0,1.72,0]} r={.38} c="#f3cbaa"/><Ball p={[0,1.83,-.13]} r={.43} c="#3b251d"/>
  <V p={[-.35,1.35,-.05]} s={[.18,1,.25]} c="#3b251d"/><V p={[.35,1.35,-.05]} s={[.18,1,.25]} c="#3b251d"/>
  <group position={[0,1.76,.35]}><group ref={eyes}><Ball p={[-.13,0,0]} r={.045} c="#2a1710"/><Ball p={[.13,0,0]} r={.045} c="#2a1710"/></group></group>
  <group ref={brows}><V p={[-.13,1.86,.37]} s={[.14,.025,.02]} c="#3b251d"/><V p={[.13,1.86,.37]} s={[.14,.025,.02]} c="#3b251d"/></group>
  {happy&&<mesh position={[0,1.63,.37]} rotation={[0,0,Math.PI]}><torusGeometry args={[.12,.022,8,16,Math.PI]}/><meshStandardMaterial color="#c4515a"/></mesh>}
  <mesh visible={!happy||talking} ref={m} position={[0,1.58,.36]}><boxGeometry args={[.16,.03,.03]}/><meshStandardMaterial color="#c4515a"/></mesh>
  <group ref={arm} position={[.45,1.2,0]}><V p={[0,-.4,0]} s={[.18,.8,.2]} c="#6b6b73"/></group>
  <Html center position={[0,2.6,0]}><b style={{color:'#4fd8ff'}}>Дильназ</b></Html></group>}
export default function Scene({players,online,talking,world,winner,happy}:any){const n=players.length,w=Math.max(8,n*1.3),won=players.some((p:any)=>p.finished_at);
 return <Canvas camera={{position:[0,8,12],fov:55}} onCreated={({camera})=>camera.lookAt(0,0,-8)}>
  <color attach="background" args={[LOOK[world][0]]}/><ambientLight intensity={1}/><directionalLight position={[5,10,5]} intensity={2}/><Stars/>
  <V p={[0,-.4,-10]} s={[w,.5,25]} c={LOOK[world][1]}/><Props w={world} x={w/2}/><Sparkles key={world} count={80} scale={[w,5,20]} position={[0,2,-10]} size={4}/>
  {[1,2,3,4].map(k=><V key={k} p={[0,-.1,-k*4.2]} s={[w,.1,.3]} c="#4fd8ff" e="#4fd8ff"/>)}
  <V p={[0,-.1,-21]} s={[w,.12,.8]} c="#ffc94a" e="#ffc94a"/>
  {[-1,1].map(s=><Float key={s} speed={2}><V p={[s*(w/2+4),1,-12]} s={[3,1,3]} c="#6b4bd6"/><V p={[s*(w/2+4),3,-12]} s={[.8,3,.8]} c="#4fd8ff" e="#146a8a"/></Float>)}
  <mesh position={[0,2,-23]}><torusGeometry args={[3,.25,16,64]}/><meshStandardMaterial color="#a879ff" emissive="#6b2bd6"/></mesh>
  <group position={[0,1,-23]}><V p={[0,0,0]} s={[1.4,1.6,.8]} c="#9fb3d9"/><V p={[0,1.4,0]} s={[1.1,.9,.8]} c="#c9d6f2"/>
   {[-.25,.25].map(x=><V key={x} p={[x,1.5,.42]} s={[.22,.18,.05]} c={won?'#3f6':'#333'} e={won?'#3f6':'#000'}/>)}</group>
  {won&&<Sparkles count={200} scale={[w,6,10]} position={[0,3,-20]} size={8} color="#ffc94a"/>}
  {players.map((p:any,i:number)=><Avatar key={p.id} p={p} i={i} online={online.includes(p.id)} x={(i-(n-1)/2)*1.3} win={p.id===winner}/>)}
  <Dilnaz talking={talking} happy={happy}/></Canvas>}
