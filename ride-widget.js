(function(){
  'use strict';
  const {places,route,estimate}=window.MiniVacRoutes;
  const $=id=>document.getElementById(id);
  const from=$('rideFrom'),to=$('rideTo'),round=$('roundTrip'),delay=$('delayMinutes');
  const ids=Object.keys(places);
  for(const el of [from,to]){
    const empty=document.createElement('option');empty.value='';empty.textContent='Selecciona un lugar';el.appendChild(empty);
    for(const id of ids){const opt=document.createElement('option');opt.value=id;opt.textContent=places[id][0];el.appendChild(opt);}
  }
  from.value='riu';to.value='multi';
  let current=null,request=0,controller=null;
  const money=n=>'$'+n.toFixed(2);
  function line(label,value){
    const row=document.createElement('div'),l=document.createElement('span'),v=document.createElement('strong');
    l.textContent=label;v.textContent=value;row.append(l,v);$('rideBreakdown').appendChild(row);
  }
  function render(){
    const a=from.value,b=to.value,back=round.checked;
    $('rideBreakdown').replaceChildren();
    const chat=$('rideWhatsApp'),map=$('rideMap');
    if(!a||!b||a===b||!current){
      $('rideTotal').textContent='Por calcular';
      $('rideStatus').textContent=a&&a===b?'Elige dos lugares diferentes.':'Selecciona origen y destino.';
      chat.hidden=true;map.hidden=true;return;
    }
    const minutes=Math.min(1440,Math.max(0,Number(delay.value)||0));
    const km=current.out+(back?current.back:0),cost=estimate(km,minutes);
    $('rideTotal').textContent=money(cost.total);
    line('Ida',current.out.toFixed(1)+' km');
    if(back)line('Regreso',current.back.toFixed(1)+' km');
    line('Distancia total',km.toFixed(1)+' km');
    line('Base · $1.25/km',money(cost.base));
    if(cost.traffic)line('Demora adicional',money(cost.traffic));
    line('Espera incluida','Hasta 5 min');
    $('rideStatus').textContent=current.mode==='google'
      ?'Ruta de menor distancia entre las alternativas sin peajes detectados. Confirma restricciones con el conductor.'
      :current.mode==='unavailable'
      ?'No se pudo verificar la ruta. Se muestra una referencia aproximada, sin garantía de evitar peajes.'
      :'Referencia aproximada de una red simplificada sin corredores. No verifica calles, peajes ni tráfico en vivo.';
    const origin=places[a][1],dest=places[b][1];
    let url='https://www.google.com/maps/dir/?api=1&travelmode=driving&avoid=tolls&origin='+encodeURIComponent(origin)+'&destination='+encodeURIComponent(back?origin:dest);
    if(back)url+='&waypoints='+encodeURIComponent(dest);
    map.href=url;map.hidden=false;
    const message='Hola Mini-Vac, quiero consultar '+(back?'ida y vuelta':'ida')+' de '+places[a][0]+' a '+places[b][0]+'. Estimado '+money(cost.total)+' ('+km.toFixed(1)+' km).'+(minutes?' Demora prevista '+minutes+' min.':'')+' ¿Me confirmas el precio?';
    chat.href='https://wa.me/50762464619?text='+encodeURIComponent(message);chat.hidden=false;
  }
  async function updateRoute(){
    const n=++request;if(controller)controller.abort();
    const a=from.value,b=to.value,back=round.checked;
    const out=route(a,b),ret=back?route(b,a):{km:0};
    if(!out||!ret){current=null;render();return;}
    current={out:out.km,back:ret.km,mode:'reference'};render();
    controller=new AbortController();
    try{
      const res=await fetch('api/route',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({from:a,to:b,roundTrip:back}),signal:controller.signal});
      if(n!==request)return;
      if(!res.ok){current.mode='unavailable';render();return;}
      const data=await res.json();
      if(n!==request)return;
      if(data.mode==='google'&&Number.isFinite(data.out)&&data.out>0&&(!back||(Number.isFinite(data.back)&&data.back>0))){
        current={out:Math.round(data.out*10)/10,back:back?Math.round(data.back*10)/10:0,mode:'google'};render();
      }
    }catch(e){if(n===request&&e.name!=='AbortError'){current.mode='unavailable';render();}}
  }
  for(const el of [from,to,round])el.addEventListener('change',updateRoute);
  delay.addEventListener('input',render);
  $('swapRide').addEventListener('click',()=>{const old=from.value;from.value=to.value;to.value=old;updateRoute();});
  updateRoute();
})();
