(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MiniVacRoutes=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const places={
    riu:['Riu Plaza · Calle 50','Hotel Riu Plaza Panama, Calle 50, Panama City, Panama'],
    casco:['Casco Antiguo','Plaza de la Independencia, Casco Antiguo, Panama City, Panama'],
    cinta:['Cinta Costera','Cinta Costera, Avenida Balboa, Panama City, Panama'],
    pacifica:['Punta Pacífica','Hospital Punta Pacifica, Panama City, Panama'],
    point:['The Point · Punta Paitilla','The Point, Punta Paitilla, Panama City, Panama'],
    sortis:['Sortis · Obarrio','Sortis Hotel, Obarrio, Panama City, Panama'],
    costa:['Costa del Este · Westin Marriott','The Westin Panama, Avenida La Rotonda, Costa del Este, Panama City, Panama'],
    multi:['Multiplaza Panamá','Multiplaza Pacific Mall, Via Israel, Panama City, Panama'],
    tocumen:['Aeropuerto de Tocumen (PTY)','Tocumen International Airport, Terminal 2, Panama'],
    blb:['Aeropuerto Panamá Pacífico (BLB)','Panama Pacifico International Airport, Panama'],
    pac:['Aeropuerto de Albrook (PAC)','Marcos A Gelabert International Airport, Panama City, Panama'],
    albrook:['Albrook Mall','Albrook Mall, Panama City, Panama'],
    metro:['Metro Mall','Metro Mall, Avenida Domingo Diaz, Panama'],
    alta:['AltaPlaza Mall','AltaPlaza Mall, Via Centenario, Panama'],
    amador:['Amador · Isla Flamenco','Isla Flamenco, Calzada de Amador, Panama'],
    miraflores:['Esclusas de Miraflores','Miraflores Visitor Center, Panama Canal, Panama'],
    dorado:['El Dorado','El Dorado Mall, Panama City, Panama'],
    viaarg:['Vía Argentina','Via Argentina, Panama City, Panama'],
    centro:['JW Marriott · Punta Pacífica','JW Marriott Panama, Punta Pacifica, Panama'],
    aeropuerto:['Avenida Balboa · Hotel Hilton','Hilton Panama, Avenida Balboa, Panama City, Panama']
  };
  // Distancias orientativas por tramos de vías urbanas y Puente de las Américas.
  // Se excluyen los corredores de peaje del modelo. Son referencias aproximadas,
  // no mediciones de una ruta navegable ni una garantía de ausencia de peajes.
  const edges=[
    ['casco','cinta',3.3],['casco','albrook',4.6],['casco','amador',6.1],
    ['cinta','aeropuerto',1.5],['aeropuerto','riu',2.2],['riu','cinta',2.9],
    ['riu','sortis',1.7],['sortis','viaarg',1.6],['viaarg','dorado',3.1],
    ['dorado','alta',4.0],['dorado','pac',5.0],['pac','albrook',1.6],
    ['riu','albrook',6.1],['riu','amador',8.1],['amador','miraflores',7.0],
    ['albrook','miraflores',8.5],['albrook','blb',12.5],
    ['riu','multi',2.6],['multi','pacifica',1.4],['pacifica','centro',0.9],
    ['centro','point',1.9],['point','riu',3.9],['multi','costa',7.2],
    ['costa','tocumen',12.0],['costa','metro',8.3],['multi','metro',10.5],
    ['metro','tocumen',12.7],['sortis','metro',11.3],['riu','metro',13.1],
    ['riu','miraflores',12.2],['riu','pac',7.5],['viaarg','multi',3.4]
  ];
  function route(a,b){
    if(!places[a]||!places[b]||a===b)return null;
    const dist={[a]:0},seen=new Set(),prev={};
    while(true){
      let u=null;for(const k of Object.keys(dist))if(!seen.has(k)&&(u===null||dist[k]<dist[u]))u=k;
      if(u===null)return null;if(u===b)break;seen.add(u);
      for(const [x,y,w] of edges){const v=x===u?y:y===u?x:null;if(v===null||seen.has(v))continue;
        if(dist[v]===undefined||dist[u]+w<dist[v]){dist[v]=dist[u]+w;prev[v]=u;}}
    }
    let path=[b];while(path[0]!==a)path.unshift(prev[path[0]]);
    return {km:Math.round(dist[b]*10)/10,path};
  }
  function estimate(km,delayMinutes=0){
    const delay=Math.max(0,Number(delayMinutes)||0);
    const traffic=delay>30?Math.ceil((delay-30)/30)*5:0;
    const base=Math.round(km*1.25*100)/100;
    return {base,traffic,total:Math.round((base+traffic)*100)/100};
  }
  return {places,route,estimate};
});
