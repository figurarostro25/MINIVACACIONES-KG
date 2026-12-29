const {places}=require('../routing-data.js');

async function googleRoute(from,to) {
  const response=await fetch('https://routes.googleapis.com/directions/v2:computeRoutes',{
    method:'POST',signal:AbortSignal.timeout(8000),
    headers:{
      'Content-Type':'application/json',
      'X-Goog-Api-Key':process.env.GOOGLE_MAPS_API_KEY,
      'X-Goog-FieldMask':'routes.distanceMeters,routes.travelAdvisory.tollInfo'
    },
    body:JSON.stringify({
      origin:{address:places[from][1]},destination:{address:places[to][1]},
      travelMode:'DRIVE',routingPreference:'TRAFFIC_UNAWARE',
      routeModifiers:{avoidTolls:true,avoidFerries:true},
      computeAlternativeRoutes:true,extraComputations:['TOLLS']
    })
  });
  if(!response.ok)throw new Error('routing unavailable');
  const data=await response.json();
  // Evitar rutas con peajes identificados. Google no garantiza evitarlos en todos los casos.
  const candidates=(data.routes||[]).filter(r=>Number.isFinite(r.distanceMeters)&&r.distanceMeters>0&&!r.travelAdvisory?.tollInfo);
  if(!candidates.length)throw new Error('no suitable route');
  return Math.min(...candidates.map(r=>r.distanceMeters))/1000;
}
module.exports=async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Método no permitido'});}
  let body=req.body;
  if(typeof body==='string'){try{body=JSON.parse(body);}catch{return res.status(400).json({error:'Solicitud inválida'});}}
  const {from,to,roundTrip}=body||{};
  if(!Object.hasOwn(places,from||'')||!Object.hasOwn(places,to||'')||from===to)
    return res.status(400).json({error:'Selecciona dos lugares diferentes'});
  // No activar servicios facturables sin habilitación expresa del propietario.
  if(process.env.ENABLE_GOOGLE_ROUTES!=='true'||!process.env.GOOGLE_MAPS_API_KEY)
    return res.status(200).json({mode:'reference'});
  try{
    const [out,back]=await Promise.all([googleRoute(from,to),roundTrip===true?googleRoute(to,from):Promise.resolve(0)]);
    return res.status(200).json({mode:'google',out,back});
  }catch{return res.status(503).json({error:'No se pudo verificar una ruta sin peajes detectados'});}
};
