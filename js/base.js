function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function icone(n){const g='http://www.w3.org/2000/svg',v=document.createElementNS(g,'svg'),u=document.createElementNS(g,'use');v.setAttribute('class','i');v.setAttribute('aria-hidden','true');u.setAttribute('href','#i-'+n);v.append(u);return v}
const ICONES={'Iniciar sessão':'iniciar','Iniciar':'iniciar','Pausar':'pausar','Finalizar sessão':'fim','Fui interrompido':'alerta','Guardar ficha':'guardar','Guardar':'guardar','Voltar à sessão':'iniciar','Descartar':'apagar','Feito':'ok','Apagar':'apagar','Baixar planilha (CSV)':'baixar'}
const enfeitar=b=>{const n=ICONES[b.textContent];if(n)b.prepend(icone(n));return b}
function btn(txt,fn,cls){const b=el('button',cls,txt);enfeitar(b);b.onclick=fn;return b}
const VIEWS={}
const TIT={ficha:['Trabalhando em','Defina o resultado, trabalhe, finalize.'],caixa:['Caixa de Pensamentos','O que você não quer esquecer, de qualquer trabalho.']}
let rascunho=null
let parada=false
function render(){
  if(parada)return
  document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'))
  document.documentElement.dataset.t=s.tema
  $('h').textContent=TIT[v][0];$('sub').textContent=TIT[v][1]
  $('view').replaceChildren(VIEWS[v]())
  $('projs').replaceChildren(...[...new Set([...s.fichas,...s.tarefas,...(s.caixa||[])].map(f=>f.p).filter(Boolean))].map(p=>new Option(p)))
  $('captura').hidden=!(v==='ficha'&&s.ficha)
  $('pag').textContent=document.querySelector('[data-v="'+v+'"] .nome').textContent
  $('pag-i').replaceChildren(icone(v==='caixa'?'caixa':'sessao'))
  status();cron()
}
function anotar(){
  const t=$('novo').value.trim();if(!t||parada||!s.ficha)return
  ;(s.caixa=s.caixa||[]).unshift({id:id(),t,tipo:'Ideia futura',dia:'',p:s.ficha.p,c:Date.now(),ok:false,sid:s.ficha.id})
  $('novo').value='';salvar();if(s.ficha.fechando)render();$('aviso').textContent='Guardado na Caixa. Volte à tarefa.'
}
// o que estava na antiga página Ideias passa para a Caixa
function migrar(){
  s.caixa=s.caixa||[]
  const velhos=s.tarefas.filter(t=>['ideia','fila','fazendo'].includes(t.s))
  velhos.forEach(t=>{if(!s.caixa.some(x=>x.id===t.id))s.caixa.push({id:t.id,t:t.t,tipo:'Ideia futura',dia:'',p:t.p||'',c:t.c||Date.now(),ok:false,sid:t.sid||''})})
  s.tarefas=s.tarefas.filter(t=>!velhos.includes(t))
}
document.querySelector('[data-add]').onclick=anotar
$('novo').onkeydown=e=>{if(e.key==='Enter')anotar()}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{v=b.dataset.v;$('aviso').textContent='';render()})
$('tema').onclick=()=>{s.tema=s.tema==='dark'?'light':'dark';salvar();render()}
$('arquivo').onchange=async e=>{
  try{const d=JSON.parse(await e.target.files[0].text())
    juntar(d);salvar();render();$('aviso').textContent='Cópia restaurada. Nada do que já estava aqui foi apagado.'
  }catch(x){$('aviso').textContent='Esse arquivo não é uma cópia da Bancada.'}
  e.target.value=''
}
addEventListener('storage',e=>{
  if(e.key!==K)return
  parada=true
  const c=el('section','card');c.append(el('h2',null,'A Bancada foi alterada em outra aba'),el('p','mute','Para não apagar nada, esta aba parou de salvar.'),btn('Recarregar',()=>location.reload(),'p'))
  $('view').replaceChildren(c);$('captura').hidden=true;document.title='Bancada'
})
const TIPOS=['Pesquisa','Conteúdo','Design','Código','Correção','Outro']
const seg=f=>Math.floor(f.acum+(f.ini?(Date.now()-f.ini)/1000:0))
const hms=n=>[n/3600|0,(n/60|0)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':')
const dur=n=>n<3600?Math.round(n/60)+' min':(n/3600|0)+'h'+String(Math.round(n/60)%60).padStart(2,'0')
function campo(nome,e,larga){const l=el('label',larga?'larga':'',nome);l.append(e);return l}
function entrada(tag,val,dica){const e=el(tag);e.value=val||'';if(dica)e.placeholder=dica;return e}
function escolha(ops,val){const e=el('select');ops.forEach(o=>e.add(new Option(o,o,false,o===val)));return e}
