// Salas en línea: quien crea la sala reparte las posiciones a los demás
(()=>{const HUELLA="0a9e4a66142dbedd7fde1279fd92d1f94dca46a4c90f69d2a5fb49dfaf8c1205",PRE='dragonbosque-',ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
let dueno,modo=null,codigo='',peer=null,aviso=()=>{},yo={};
const listoRol=new Promise(r=>dueno=r),otros=new Map(),conex=new Set();
const lista=()=>[...otros].filter(([,v])=>Date.now()-v.t<5000).map(([id,v])=>({peer:id,sameTab:false,presence:v.p}));
const sala={onPeers(f){aviso=f},async presence(p){yo=p}};
window.claude={use:async n=>n==='user'?{isOwner:()=>listoRol}:n==='room'&&modo!=='solo'?sala:null};
setInterval(()=>{if(modo==='host'){const todos=[...lista(),{peer:'host',presence:yo}];
  for(const c of conex)if(c.open)c.send({lista:todos.filter(q=>q.peer!==c.peer)});aviso({peers:lista()})}
 else if(modo==='unido'){for(const c of conex)if(c.open)c.send({yo});aviso({peers:lista()})}},150);
addEventListener('DOMContentLoaded',()=>{const v=document.createElement('div');
 v.style.cssText='position:fixed;inset:0;z-index:20;background:#17352b;color:#fff;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;padding:20px;text-align:center';
 v.innerHTML='<h2>Dragón del bosque 3D</h2><input id="sala" maxlength="6" placeholder="Código de sala"><button id="unir">Unirme a la sala</button><button id="abrir">Crear sala</button><button id="solo">Jugar solo</button><input id="maestra" type="password" placeholder="Código de creador (opcional)"><p id="estado"></p>';
 document.body.appendChild(v);
 try{v.querySelector('#maestra').value=localStorage.getItem('lumo-creador')||''}catch(_){}
 for(const i of v.querySelectorAll('input'))i.style.cssText='font:inherit;padding:12px;border-radius:10px;user-select:text;-webkit-user-select:text;text-align:center';
 const $=id=>v.querySelector('#'+id),estado=t=>$('estado').textContent=t;
 async function listo(){const t=$('maestra').value.trim().toUpperCase();
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(h===HUELLA)try{localStorage.setItem('lumo-creador',t)}catch(_){}
  dueno(h===HUELLA);v.remove();
  if(codigo){const e=document.createElement('div');e.textContent='Sala '+codigo;e.style.cssText='position:fixed;right:8px;top:45%;background:#000a;color:#fff;padding:6px 10px;border-radius:8px';document.body.appendChild(e)}}
 function recibe(c){c.on('data',m=>{if(modo==='host'&&m.yo)otros.set(c.peer,{p:m.yo,t:Date.now()});
   else if(modo==='unido'&&Array.isArray(m.lista)){otros.clear();for(const q of m.lista)otros.set(q.peer,{p:q.presence,t:Date.now()})}});
  c.on('close',()=>{conex.delete(c);otros.delete(c.peer)})}
 $('solo').onclick=()=>{modo='solo';listo()};
 $('abrir').onclick=()=>{if(peer)peer.destroy();estado('Creando sala…');const cod=[...crypto.getRandomValues(new Uint8Array(6))].map(n=>ABC[n%ABC.length]).join('');
  peer=new Peer(PRE+cod,window.PEER_OPTS);peer.on('open',()=>{modo='host';codigo=cod;listo()});
  peer.on('connection',c=>{if(conex.size>=8)return c.on('open',()=>c.close());conex.add(c);recibe(c)});
  peer.on('disconnected',()=>{if(!peer.destroyed)peer.reconnect()});peer.on('error',()=>estado('No se pudo crear la sala. Revisa tu internet.'))};
 $('unir').onclick=()=>{const cod=$('sala').value.trim().toUpperCase();if(cod.length!==6)return estado('El código tiene 6 caracteres.');
  if(peer)peer.destroy();estado('Conectando…');peer=new Peer(window.PEER_OPTS);
  peer.on('error',()=>estado('No encontré la sala o falló la conexión.'));
  peer.on('open',()=>{const c=peer.connect(PRE+cod);c.on('open',()=>{modo='unido';codigo=cod;conex.add(c);recibe(c);listo()})})};
})})();
