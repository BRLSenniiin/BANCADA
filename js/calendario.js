// Calendário: só lê fichas, sessão aberta e Caixa. Não grava nada.
TIT.calendario=['Calendário','O espelho do que você fez, montado a partir das outras páginas.']
let diaSel=diaHoje()
const chave=ms=>new Date(ms).toLocaleDateString('sv'),deChave=k=>new Date(k+'T12:00')
const somaDias=(k,n)=>{const d=deChave(k);d.setDate(d.getDate()+n);return chave(d)}
function atividades(){
  const sessao=(f,quando,ok,seg)=>({dia:chave(quando),p:f.p||'Sem projeto',t:f.t,ok,seg,nota:f.nota||'',origem:'Sessão'})
  const l=s.fichas.map(f=>sessao(f,f.d,f.ok,f.seg))
  if(s.ficha)l.push(sessao(s.ficha,s.ficha.dia||Date.now(),false,seg(s.ficha)))
  ;(s.caixa||[]).forEach(x=>{const dia=x.dia||(x.ok&&x.feitoEm?chave(x.feitoEm):'');if(dia)l.push({dia,p:x.p||'Sem projeto',t:x.t,ok:x.ok,seg:0,origem:x.tipo})})
  return l
}
const conta=l=>{const feitas=l.filter(a=>a.ok).length;return{total:l.length,feitas,pend:l.length-feitas,seg:l.reduce((n,a)=>n+a.seg,0),pct:l.length?Math.round(feitas/l.length*100):0}}
function barra(pct){const b=el('div','barra'),i=el('i');i.style.width=pct+'%';b.append(i);return b}
function resumo(titulo,l){
  const c=conta(l),sec=el('section','card bloco'),info=el('div','info')
  for(const[r,n]of[['Previstas',c.total],['Concluídas',c.feitas],['Pendentes',c.pend]]){const d=el('div');d.append(el('span','mute',r),el('strong',null,n));info.append(d)}
  sec.append(el('h2',null,titulo),info,barra(c.pct),el('p','mute',c.pct+'% concluído · '+dur(c.seg)+' de concentração'))
  return sec
}
function projetos(sec,l){
  for(const p of new Set(l.map(a=>a.p))){
    const da=l.filter(a=>a.p===p),c=conta(da),d=el('div','t')
    d.append(el('b',null,p),barra(c.pct),el('div','mute',c.feitas+' de '+c.total+' concluídas · '+dur(c.seg)))
    da.forEach(a=>d.append(el('div','item'+(a.ok?' ok':''),(a.ok?'✓ ':'○ ')+a.t+' ('+a.origem+')'+(a.nota?': '+a.nota:''))))
    sec.append(d)
  }
  if(!l.length)sec.append(el('p','vazio','Nenhuma movimentação neste dia.'))
}
VIEWS.calendario=()=>{
  const g=el('div'),todas=atividades(),noDia=k=>todas.filter(a=>a.dia===k),ref=deChave(diaSel),mes=diaSel.slice(0,7)
  const m=el('section','card'),topo=el('div','mes-topo'),grade=el('div','grade')
  const irMes=n=>()=>{const d=new Date(ref.getFullYear(),ref.getMonth()+n,1,12);diaSel=chave(d);render()}
  const ant=el('button',null,'‹'),prox=el('button',null,'›');ant.onclick=irMes(-1);prox.onclick=irMes(1);ant.setAttribute('aria-label','Mês anterior');prox.setAttribute('aria-label','Próximo mês')
  topo.append(ant,el('h2',null,ref.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})),prox)
  ;['seg','ter','qua','qui','sex','sáb','dom'].forEach(n=>grade.append(el('span','mute',n)))
  const primeiro=mes+'-01',vazios=(deChave(primeiro).getDay()+6)%7
  for(let i=0;i<vazios;i++)grade.append(el('span'))
  for(let k=primeiro;k.startsWith(mes);k=somaDias(k,1)){
    const c=conta(noDia(k)),b=el('button','dia'+(k===diaSel?' sel':'')+(k===diaHoje()?' hoje':''));b.dataset.dia=k
    b.setAttribute('aria-label',br(k)+': '+c.feitas+' de '+c.total+' concluídas')
    b.append(el('span',null,+k.slice(8)));if(c.total)b.append(barra(c.pct),el('small',null,c.feitas+'/'+c.total))
    grade.append(b)
  }
  grade.onclick=e=>{const b=e.target.closest('[data-dia]');if(b){diaSel=b.dataset.dia;render()}}
  m.append(topo,grade)
  const dia=resumo('Dia '+br(diaSel),noDia(diaSel));projetos(dia,noDia(diaSel))
  const ini=somaDias(diaSel,-((ref.getDay()+6)%7)),dias=[0,1,2,3,4,5,6].map(i=>somaDias(ini,i))
  const sem=resumo('Semana de '+br(ini),todas.filter(a=>dias.includes(a.dia)))
  dias.forEach(k=>{const c=conta(noDia(k)),r=el('div','linha-sem');r.append(el('span',null,deChave(k).toLocaleDateString('pt-BR',{weekday:'short',day:'numeric'})),barra(c.pct),el('span','mute',c.total?c.feitas+'/'+c.total+' · '+dur(c.seg):'sem registro'));sem.append(r)})
  const doMes=todas.filter(a=>a.dia.startsWith(mes)),tm=resumo('Mês inteiro',doMes)
  for(const p of new Set(doMes.map(a=>a.p))){const c=conta(doMes.filter(a=>a.p===p)),r=el('div','linha-sem');r.append(el('span',null,p),barra(c.pct),el('span','mute',c.feitas+'/'+c.total+' · '+dur(c.seg)));tm.append(r)}
  g.append(m,dia,sem,tm);return g
}
