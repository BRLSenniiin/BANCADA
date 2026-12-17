const K='bancada-v2',$=id=>document.getElementById(id),DUR=1500
const NOMES={ideia:'Ideias',fila:'A fazer',fazendo:'Fazendo (máx. 1)',feito:'Feito'}
const PLANO=[['GTA VI','Confirmar a raridade da platina|Revisar o roteiro'],['Vertigo','Revisar perdíveis e roteiro'],['Silent Hill 2','Conferir perdíveis|Confirmar a raridade'],['Until Dawn','Conferir perdíveis|Confirmar a raridade|Colocar capa e wallpaper'],['Abiotic Factor','Revisar troféus e perdíveis'],['Subnautica','Confirmar dificuldade, horas e raridade|Colocar capa e wallpaper'],['Virginia','Preencher os 18 troféus|Escrever o roteiro|Escrever a jogabilidade'],['This War of Mine','Preencher os 29 troféus|Revisar o roteiro'],['Vampyr','Preencher os 29 troféus|Listar os perdíveis'],['Shadow of the Colossus','Preencher os 38 troféus|Listar os perdíveis']]
let s={tarefas:[],sessoes:[],revisao:'',fim:0,resta:DUR,ficha:null,fichas:[],tema:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'},v='ficha'
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6)
try{
  const n=JSON.parse(localStorage.getItem(K)),a=JSON.parse(localStorage.getItem('bancada-v1'))
  if(n)Object.assign(s,n)
  else if(a){const m=(l,e)=>(l||[]).map(x=>({id:id(),t:x.t,p:'',s:e,d:x.d||0}))
    s.tarefas=[...m(a.atual?[a.atual]:[],'fazendo'),...m(a.fila,'fila'),...m(a.ideias,'ideia'),...m(a.feito,'feito')];s.revisao=a.revisao||''}
}catch(e){try{const bruto=localStorage.getItem(K);if(bruto)localStorage.setItem(K+'-corrompido',bruto)}catch(x){}}
const salvar=()=>{if(parada)return;s.salvoEm=Date.now();try{localStorage.setItem(K,JSON.stringify(s))}catch(e){$('aviso').textContent='Este navegador não salvou. Baixe uma cópia de segurança.'}gravarArquivo()}
let arq=null,arqOk=false,falhou=false,hora=0,fila=Promise.resolve()
function status(){
  if(!$('salvo'))return
  $('b-reativar').hidden=!(arq&&!arqOk);$('m-baixar').classList.toggle('alerta',!!(falhou||(arq&&!arqOk)))
  $('salvo').textContent=falhou?'Atenção: não consegui gravar no arquivo. Baixe uma cópia agora.':arqOk?'Salvando no navegador e no arquivo '+arq.name+(hora?' (última gravação às '+new Date(hora).toLocaleTimeString('pt-BR')+')':''):arq?'Arquivo '+arq.name+' desconectado: toque na seta ↓ e em Reativar salvamento.':'Salvo só neste navegador. Na seta ↓ você cria um arquivo para não depender dele.'
}
function gravarArquivo(){
  if(!arqOk)return fila
  return fila=fila.then(async()=>{try{const w=await arq.createWritable();await w.write(JSON.stringify(s));await w.close();falhou=false;hora=Date.now()}catch(e){falhou=true}status()})
}
function juntar(d){
  if(!d||!Array.isArray(d.tarefas)||!Array.isArray(d.sessoes))throw 0
  const une=(a,b)=>{const ids=new Set(a.map(x=>x.id));return a.concat((b||[]).filter(x=>!ids.has(x.id)))}
  s.tarefas=une(s.tarefas,d.tarefas);s.caixa=une(s.caixa||[],d.caixa);s.fichas=une(s.fichas,d.fichas).sort((a,b)=>b.d-a.d)
  const ses=new Set(s.sessoes.map(x=>x.d));s.sessoes=s.sessoes.concat(d.sessoes.filter(x=>!ses.has(x.d)))
  if(!s.ficha&&d.ficha&&!s.fichas.some(f=>f.id===d.ficha.id))s.ficha=d.ficha
  if(!s.revisao)s.revisao=d.revisao||''
  migrar()
}
function cofre(modo,valor){return new Promise((ok,no)=>{const r=indexedDB.open('bancada',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onerror=()=>no(r.error);r.onsuccess=()=>{try{const t=r.result.transaction('h',modo),o=t.objectStore('h'),q=modo==='readonly'?o.get('arq'):o.put(valor,'arq');t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)}catch(e){no(e)}}})}
async function ligar(h){
  const txt=await(await h.getFile()).text()
  if(txt.trim())juntar(JSON.parse(txt))
  arq=h;arqOk=true;salvar();await fila
}
async function conectar(){
  try{
    const h=await showSaveFilePicker({suggestedName:'bancada-salvamento.json',types:[{description:'Bancada',accept:{'application/json':['.json']}}]})
    await ligar(h);try{await cofre('readwrite',h)}catch(e){}
    navigator.storage?.persist?.();render();$('aviso').textContent='Arquivo conectado. Cada mudança agora é gravada nele.'
  }catch(e){if(e.name!=='AbortError')$('aviso').textContent='Não consegui usar esse arquivo. Nada foi alterado nele.'}
}
async function abrirExistente(){
  try{
    const[h]=await showOpenFilePicker({types:[{description:'Bancada',accept:{'application/json':['.json']}}]})
    if(await h.requestPermission({mode:'readwrite'})!=='granted')return
    await ligar(h);try{await cofre('readwrite',h)}catch(e){}
    render();$('aviso').textContent='Progresso carregado. Cada mudança agora é gravada nesse arquivo.'
  }catch(e){if(e.name!=='AbortError')$('aviso').textContent='Não consegui usar esse arquivo. Nada foi alterado nele.'}
}
async function reativar(){
  try{if(await arq.requestPermission({mode:'readwrite'})!=='granted')return;await ligar(arq);render();$('aviso').textContent='Salvamento no arquivo reativado.'}
  catch(e){$('aviso').textContent='Não achei ou não entendi o arquivo. Conecte outro ou restaure uma cópia.'}
}
function baixar(nome){const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download=(nome||'bancada-copia')+'-'+new Date().toLocaleString('sv').replace(/\D/g,'').slice(0,12)+'.json';a.click()}
$('b-copia').onclick=()=>baixar();$('b-criar').onclick=conectar;$('b-reativar').onclick=reativar;$('b-restaurar').onclick=()=>$('arquivo').click();$('b-abrir').onclick=abrirExistente
if(!('showSaveFilePicker' in window))$('b-criar').hidden=$('b-abrir').hidden=true
document.addEventListener('click',e=>document.querySelectorAll('.menu[open]').forEach(m=>{if(!m.contains(e.target)||e.target.closest('.menu button'))m.open=false}))
