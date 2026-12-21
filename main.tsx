import {createRoot} from 'react-dom/client';import './index.css';
const root=createRoot(document.getElementById('root')!);
if(!(window as any).QADAM?.url?.startsWith('https://')||!(window as any).QADAM?.key)
 root.render(<p style={{padding:32,fontSize:20}}>Supabase баптаулары жоқ. config.js файлына Supabase URL мен anon key жазып, сайтты қайта жариялаңыз.</p>);
else{const phone=/^\/(join|participant)/.test(location.pathname);
 (phone?import('./Player'):import('./Host')).then(({default:Page})=>root.render(<Page/>))}
