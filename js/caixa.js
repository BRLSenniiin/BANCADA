const TIPOSC=['Lembrete','Pensamento','Ideia futura','Observação']
const diaHoje=()=>new Date().toLocaleDateString('sv'),br=d=>d.split('-').reverse().join('/')
let busca='',filtro='Todos'
function linhaC(x){
  const r=el('div','t'+(x.ok?' feito':'')),l=el('div','linha');r.dataset.id=x.id
  r.append(el('div',null,x.t),el('div','mute',[x.tipo,x.p,x.dia&&'para '+br(x.dia),'anotado em '+new Date(x.c).toLocaleDateString('pt-BR')].filter(Boolean).join(' · ')))
  const a=el('button',null,x.ok?'Reabrir':'Feito'),b=el('button',null,'Apagar');a.dataset.c='ok';b.dataset.c='apagar';l.append(enfeitar(a),enfeitar(b));r.append(l);return r
}
function paraHoje(){
  const l=(s.caixa||[]).filter(x=>!x.ok&&x.dia&&x.dia<=diaHoje())
  const c=el('section','card bloco');c.hidden=!l.length;c.append(el('h2',null,'Para hoje'),...l.map(linhaC));return c
}
$('view').addEventListener('click',e=>{
  const b=e.target.closest('button[data-c]');if(!b||parada)return
  const x=s.caixa.find(y=>String(y.id)===b.closest('[data-id]').dataset.id);if(!x)return
  if(b.dataset.c==='ok'){x.ok=!x.ok;x.feitoEm=x.ok?Date.now():0}
  else{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar?';return}s.caixa.splice(s.caixa.indexOf(x),1)}
  salvar();render()
})
VIEWS.caixa=()=>{
  const g=el('div'),n=el('section','card'),cs=el('div','campos'),t=entrada('input','','Ex.: responder o cliente'),tp=escolha(TIPOSC),dia=entrada('input',''),p=entrada('input','','Opcional')
  dia.type='date';p.setAttribute('list','projs')
  const guardar=()=>{if(!t.value.trim()||parada)return;(s.caixa=s.caixa||[]).unshift({id:id(),t:t.value.trim(),tipo:tp.value,dia:dia.value,p:p.value.trim(),c:Date.now(),ok:false});salvar();render();$('aviso').textContent='Guardado na caixa.'}
  t.onkeydown=e=>{if(e.key==='Enter')guardar()}
  cs.append(campo('O que você não quer esquecer',t,true),campo('Tipo',tp),campo('Para qual dia (opcional)',dia),campo('Trabalho ou projeto',p))
  n.append(cs,btn('Guardar',guardar,'p grande'))
  const a=el('section','card bloco'),fs=el('div','campos'),q=entrada('input',busca,'Palavra, projeto ou data'),ft=escolha(['Todos',...TIPOSC,'Feitos'],filtro),lista=el('div')
  const mostrar=()=>{
    const termo=busca.toLowerCase(),l=(s.caixa||[]).filter(x=>(filtro==='Feitos'?x.ok:!x.ok&&(filtro==='Todos'||x.tipo===filtro))&&[x.t,x.p,x.dia?br(x.dia):'',new Date(x.c).toLocaleDateString('pt-BR')].join(' ').toLowerCase().includes(termo))
    lista.replaceChildren(...l.map(linhaC));if(!l.length)lista.append(el('p','vazio','Nada encontrado.'))
  }
  q.oninput=()=>{busca=q.value;mostrar()};ft.onchange=()=>{filtro=ft.value;mostrar()}
  fs.append(campo('Pesquisar',q),campo('Mostrar',ft));a.append(fs,lista);mostrar()
  g.append(n,a);return g
}
