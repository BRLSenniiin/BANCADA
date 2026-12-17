let som
function bip(){try{const o=som.createOscillator(),g=som.createGain();o.connect(g);g.connect(som.destination);o.frequency.value=880;g.gain.value=.15;o.start();o.stop(som.currentTime+.6)}catch(e){}}
const liberarSom=()=>{try{som=som||new AudioContext();som.resume()}catch(e){}}
const hoje=()=>s.fichas.filter(f=>new Date(f.d).toDateString()===new Date().toDateString()).reduce((a,f)=>a+f.seg,0)+(s.ficha?seg(s.ficha):0)
function abrirFicha(){
  const c=el('section','card ficha'),g=el('div','campos'),u=s.fichas[0]
  const p=entrada('input',u&&u.p,'Ex.: site de games'),ar=entrada('input','','Ex.: página de Bully'),o=entrada('input','','Ex.: desenvolver a seção de Easter Eggs'),r=entrada('input','','Ex.: seção implementada e testada'),tp=escolha(TIPOS),m=entrada('input','90'),pz=entrada('input','50')
  m.type='number';m.min=1;pz.type='number';pz.min=1;p.setAttribute('list','projs')
  const dica=el('p','mute'),ver=()=>{const a=s.fichas.find(f=>f.p===p.value.trim()&&f.prox);dica.textContent=a?'Da última vez você deixou anotado: '+a.prox:''}
  p.oninput=ver
  const tar=rascunho&&s.tarefas.find(x=>x.id===rascunho)
  if(tar){p.value=tar.p||'';o.value=tar.t}
  ver()
  g.append(campo('Projeto',p),campo('Área',ar),campo('Tipo',tp),campo('Duração planejada (minutos)',m),campo('Pausa a cada (minutos)',pz),campo('Tarefa',o,true),campo('Resultado esperado',r,true))
  c.append(el('h2',null,'Nova sessão'),el('p','mute','Concentrado hoje: '+dur(hoje())),g,dica,btn('Iniciar sessão',()=>{
    if(![p,ar,o,r].every(x=>x.value.trim())||!(+m.value>0)||!(+pz.value>0)){$('aviso').textContent='Preencha projeto, área, tarefa, resultado esperado, duração e intervalo da pausa.';return}
    liberarSom()
    s.ficha={id:id(),tid:tar?tar.id:'',p:p.value.trim(),area:ar.value.trim(),t:o.value.trim(),alvo:r.value.trim(),tipo:tp.value,meta:+m.value,pausaMin:+pz.value,interr:0,ini:Date.now(),acum:0,marco:0,dia:Date.now()};$('aviso').textContent='';rascunho=null;salvar();render()
  },'p grande'))
  return c
}
function caixa(rotulo,idv){const d=el('div'),b=el('strong');b.id=idv;d.append(el('span','mute',rotulo),b);return d}
function fichaAberta(){
  const f=s.ficha,c=el('section','card ficha'),cr=el('div');cr.id='cron'
  c.append(el('span','tag',[f.p,f.area,f.tipo].filter(Boolean).join(' · ')),el('h2',null,f.t))
  if(f.alvo)c.append(el('p','objetivo','Objetivo: '+f.alvo))
  c.append(cr)
  const l=el('div','linha')
  const pausar=()=>{f.acum=seg(f);f.ini=0;f.marco=f.acum;f.avisouPausa=0}
  const seguir=()=>{liberarSom();f.ini=Date.now()}
  if(!f.fechando){
    const i=el('div','info'),b=el('div','barra'),bi=el('i'),pr=el('p','mute');bi.id='prog';pr.id='pct';b.append(bi)
    i.append(caixa('Concentrado hoje','hoje'),caixa('Próxima pausa','pausa'),caixa('Interrupções','interr'))
    l.append(btn(f.ini?'Pausar':'Iniciar',()=>{if(f.ini)pausar();else seguir();$('aviso').textContent='';salvar();render()},'grande'),
      btn('Fui interrompido',()=>{f.interr=(f.interr||0)+1;salvar();cron()},'grande'),
      btn('Finalizar sessão',()=>{if(f.ini)pausar();f.fechando=1;$('aviso').textContent='';salvar();render()},'p grande'))
    const x=btn('Descartar',()=>{if(x.dataset.ok){s.ficha=null;salvar();render()}else{x.dataset.ok=1;x.textContent='Confirmar descarte?'}});l.append(x)
    c.append(i,b,pr,l)
  }else{
    const g=el('div','campos'),min=entrada('input',f.min,'automático'),res=escolha(['Terminei','Parcial'],f.res),nc=escolha(['—','1 · muito disperso','2 · disperso','3 · razoável','4 · focado','5 · totalmente focado'],f.conc),qi=entrada('input',String(f.interr||0)),nota=entrada('input',f.nota,'O que ficou pronto'),prox=entrada('input',f.prox,'Para não se perder depois')
    min.type='number';min.min=1;qi.type='number';qi.min=0
    nc.onchange=()=>{f.conc=nc.value;salvar()};qi.oninput=()=>{f.interr=+qi.value||0;salvar()}
    res.onchange=()=>{f.res=res.value;salvar()};min.oninput=()=>{f.min=min.value;salvar()}
    nota.oninput=()=>{f.nota=nota.value;salvar()};prox.oninput=()=>{f.prox=prox.value;salvar()}
    g.append(campo('Como terminou',res),campo('Sua concentração',nc),campo('Interrupções',qi),campo('Corrigir minutos (se esqueceu ligado)',min),campo('O que fiz',nota,true),campo('Próximo passo',prox,true))
    l.append(btn('Guardar ficha',()=>{
      if(nc.value==='—'){$('aviso').textContent='Avalie sua concentração antes de guardar.';return}
      s.fichas.unshift({id:f.id||id(),p:f.p,area:f.area,t:f.t,alvo:f.alvo,tipo:f.tipo,meta:f.meta,d:Date.now(),seg:min.value>0?min.value*60:seg(f),ok:res.value==='Terminei',nota:nota.value.trim(),prox:prox.value.trim(),interr:f.interr||0,conc:parseInt(nc.value)})
      const tar=s.tarefas.find(x=>x.id===f.tid)
      if(tar&&res.value==='Terminei'){tar.s='feito';tar.d=Date.now()}
      s.ficha=null;salvar();render();$('aviso').textContent='Ficha guardada.'
      if(!arqOk){baixar('bancada-dia');$('aviso').textContent='Ficha guardada. Baixei uma cópia do seu progresso.'}
    },'p grande'),btn('Voltar à sessão',()=>{f.fechando=0;seguir();salvar();render()}))
    c.append(g,l)
    const ids=(s.caixa||[]).filter(t=>f.id&&t.sid===f.id)
    if(ids.length){c.append(el('h2','bloco','Anotado nesta sessão'));ids.forEach(t=>c.append(linhaC(t)))}
  }
  return c
}
