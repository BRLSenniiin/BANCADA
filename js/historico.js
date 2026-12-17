function historico(){
  const c=el('section','card bloco');c.append(el('h2',null,'Minhas fichas'))
  if(!s.fichas.length)c.append(el('p','vazio','Nenhuma ficha ainda. A primeira aparece aqui quando você apertar “Acabei”.'))
  s.fichas.slice(0,30).forEach(f=>{
    const r=el('div','reg'),m=el('div'),d=el('div')
    m.append(el('div',null,f.p+': '+f.t),el('div','mute',[f.area,f.alvo&&'Objetivo: '+f.alvo].filter(Boolean).join(' · ')),el('div','mute',[new Date(f.d).toLocaleDateString('pt-BR'),f.tipo,f.nota,f.conc&&'concentração '+f.conc+'/5',f.interr!=null&&'interrupções: '+f.interr].filter(Boolean).join(' · ')))
    const x=btn('Apagar',()=>{if(x.dataset.ok){s.fichas.splice(s.fichas.indexOf(f),1);salvar();render()}else{x.dataset.ok=1;x.textContent='Confirmar?'}})
    d.append(el('span','selo'+(f.ok?'':' parcial'),f.ok?'FEITO':'PARCIAL'),' ',x)
    r.append(el('b',null,dur(f.seg)),m,d);c.append(r)
  })
  if(s.fichas.length)c.append(btn('Baixar planilha (CSV)',()=>{
    const q=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"'
    const lin=[['Data','Projeto','Área','Tarefa','Resultado esperado','Tipo','Minutos','Meta','Resultado','O que fiz','Próximo passo','Interrupções','Concentração (1 a 5)'],...s.fichas.map(f=>[new Date(f.d).toLocaleDateString('pt-BR'),f.p,f.area||'',f.t,f.alvo||'',f.tipo,Math.round(f.seg/60),f.meta,f.ok?'Terminei':'Parcial',f.nota,f.prox,f.interr??'',f.conc??''])]
    const a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lin.map(l=>l.map(q).join(';')).join('\n')],{type:'text/csv'}));a.download='minhas-fichas.csv';a.click()
  }))
  return c
}
function evolucao(){
  const c=el('section','card bloco'),n=el('div','nums'),S=6048e5
  const sem=i=>s.fichas.filter(f=>{const a=Date.now()-f.d;return a>=i*S&&a<(i+1)*S})
  const med=l=>({h:l.reduce((a,f)=>a+f.seg,0),ok:l.filter(f=>f.ok).length,q:l.length})
  const a=med(sem(0)),b=med(sem(1)),dif=(x,y,fmt)=>x===y?'igual à semana anterior':(x>y?'+':'−')+fmt(Math.abs(x-y))+' que na anterior'
  ;[[dur(a.h),'trabalhado',dif(a.h,b.h,dur)],[a.ok,'fichas terminadas',dif(a.ok,b.ok,String)],[a.q?Math.round(100*a.ok/a.q)+'%':'0%','do que abriu, terminou',b.q?'antes: '+Math.round(100*b.ok/b.q)+'%':'sem comparação ainda']].forEach(([v,r,d])=>{const k=el('div');k.append(el('strong',null,v),el('div',null,r),el('div','mute',d));n.append(k)})
  const g=el('div','dias'),hs=[5,4,3,2,1,0].map(i=>med(sem(i)).h),max=Math.max(1,...hs)
  hs.forEach((h,i)=>{const k=el('div'),bar=el('i');bar.style.height=65*h/max+'%';k.append(el('span',null,dur(h)),bar,el('span',null,i===5?'esta':'-'+(5-i)+' sem'));g.append(k)})
  c.append(el('h2',null,'Estou melhorando?'),n,g);return c
}
VIEWS.ficha=()=>{const g=el('div');if(s.ficha)g.append(fichaAberta());else g.append(abrirFicha(),paraHoje(),evolucao(),historico());return g}
