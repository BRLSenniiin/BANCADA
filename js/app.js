function cron(){
  const f=s.ficha;if(parada)return
  if(!f){document.title='Bancada';return}
  const n=seg(f),falta=(f.pausaMin?f.pausaMin*60:DUR)-(n-(f.marco||0)),sobra=f.meta*60-n,relogio=!f.meta?hms(n):sobra>=0?hms(sobra):'+'+hms(-sobra),pct=f.meta?Math.floor(n/(f.meta*60)*100):0
  document.title=relogio+' · '+f.p
  if($('cron'))$('cron').textContent=relogio
  if($('interr'))$('interr').textContent=f.interr||0
  if($('hoje'))$('hoje').textContent=dur(hoje())
  if($('pausa'))$('pausa').textContent=!f.ini?'em pausa':falta>0?'em '+(falta<3600?hms(falta).slice(3):hms(falta)):'agora'
  if($('prog'))$('prog').style.width=Math.min(100,pct)+'%'
  if($('pct'))$('pct').textContent=pct+'% do tempo planejado ('+f.meta+' min)'
  if(!f.ini)return
  if(f.meta&&n>=f.meta*60&&!f.avisouMeta){f.avisouMeta=1;if(falta<=0)f.avisouPausa=1;salvar();bip();$('aviso').textContent='Tempo planejado concluído. O resultado esperado está pronto?'}
  else if(falta<=0&&!f.avisouPausa){f.avisouPausa=1;salvar();bip();$('aviso').textContent='Hora da pausa. Aperte Pausar e descanse 5 minutos.'}
}
migrar();setInterval(cron,500);render()
;(async()=>{try{const h=await cofre('readonly');if(!h||arq)return;arq=h;if(await h.queryPermission({mode:'readwrite'})==='granted')await ligar(h);render()}catch(e){status()}})()
