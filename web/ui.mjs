import {start,actors,hash,keccak256} from './engine.mjs';
const key=document.body.dataset.key;
const $=id=>document.getElementById(id);
const panel=$('panel'),status=$('status');
const select=(id,label,items,selected=0)=>'<label>'+label+'<select id="'+id+'">'+items.map((n,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
const btn=(id,label,secondary=false)=>'<button id="'+id+'" '+(secondary?'class="light"':'')+'>'+label+'</button>';
const field=(label,value)=>'<div class="metric"><small>'+label+'</small><strong>'+value+'</strong></div>';
const bar=(label,n,max)=>'<div class="line"><b>'+label+'</b><b>'+n+'</b></div><progress aria-label="'+label+'" value="'+n+'" max="'+max+'"></progress>';
const text=(id,value)=>{$(id).textContent=value};
const forms={
 'cert-check':'<label>Certificate text<textarea id="notes" maxlength="4000">Studio Academy · Course 042 · Sam Lee</textarea></label><label>Or choose a local file (up to 5 MiB)<input type="file" id="file"></label>'+btn('verify','Verify')+btn('issue','Issue',true)+btn('revoke','Revoke',true)+btn('clear','Use text',true),
};
let app,busy=false,activeBatch='';
const show=(...ids)=>{for(const el of panel.querySelectorAll('button'))el.hidden=!ids.includes(el.id)};
function describe(args){return (args[1]===1n?'Issued':'Revoked')+' · '+args[0].slice(0,12)+'…'}
function log(){
 $('download').disabled=!app.history.length;
 const rows=app.history.slice(-25).reverse().map(({name,args,gas},i)=>{
  const div=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
  b.textContent='#'+(app.history.length-i)+'  '+name+' · '+gas+' gas';
  p.textContent=args.map(x=>{
    const a=actors.indexOf(x);
    if(a>=0)return x.slice(0,6)+'…'+x.slice(-4);
    return String(x).length>18?x.slice(0,8)+'…'+x.slice(-6):x;
  }).join(' / ');
  const detail=document.createElement('p');detail.textContent=describe(args);
  div.append(detail,b,p);return div;
 });
 $('log').replaceChildren(...rows.length?rows:['Contract ready. No events yet.']);
}
async function perform(fn){
 if(busy)return;
 busy=true;panel.inert=true;$('restart').disabled=true;
 status.className='';
 try{const msg=await fn();await render();status.textContent=msg||'Ready to explore.'}
 catch(e){status.className='error';status.textContent='Blocked · '+e.message}
 finally{busy=false;panel.inert=false;$('restart').disabled=false}
}
function bind(id,fn,event='click'){$(id).addEventListener(event,()=>perform(fn))}
const index=id=>Number($(id).value);
function notes(){
 const s=$('notes').value;
 if(!s.trim())throw Error('Enter some text.');
 return hash(s);
}
async function fingerprint(){
 const f=$('file').files[0];
 if(!f)return notes();
 if(!f.size||f.size>5242880)throw Error('Choose a non-empty file up to 5 MiB.');
 return keccak256(new Uint8Array(await f.arrayBuffer()));
}
async function reset(){
 app=await start(key);
 const {send,read}=app;
 panel.innerHTML='<div id="summary"></div>'+forms[key];
 switch(key){
 case 'cert-check':{
  $('notes').oninput=()=>{text('summary','Text changed. Verify again.');status.textContent=''};
  $('file').onchange=()=>{$('notes').disabled=!!$('file').files.length;text('summary','Verify the new input.');status.textContent=''};
  bind('clear',()=>{$('file').value='';$('notes').disabled=false;return 'Using text.'});
  bind('verify',async()=>['Unknown fingerprint.','Valid certificate.','Revoked certificate.'][await read('status',await fingerprint())]);
  for(const id of ['issue','revoke'])bind(id,async()=>{await send(0,id,await fingerprint());return id==='issue'?'Issued locally.':'Revoked permanently for this session.'});
  break;
 }
 }
 return 'Local contract ready.';
}
async function render(){
 const {read,history}=app,summary=$('summary');
 log();
 switch(key){
 case 'cert-check':{
  const digest=await fingerprint();
  summary.innerHTML=field('Keccak-256', ['Unknown','Valid','Revoked'][await read('status',digest)])+'<code>'+digest+'</code>';break;
 }
 }
}
bind('restart',reset);
perform(reset);
function download(data){
 const a=document.createElement('a');
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,(_,v)=>typeof v==='bigint'?String(v):v,2)],{type:'application/json'}));
 a.href=url;a.download='vamshi-proofpetal-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$('download').onclick=()=>download({project:'ProofPetal',network:'Local VM',events:app.history.map(e=>({...e,description:describe(e.args)}))});
