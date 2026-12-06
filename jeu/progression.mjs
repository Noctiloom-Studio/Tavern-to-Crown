const games=['Machine','Mines','Crash','Plinko','Dé','Blackjack','Roulette'];
const nonnegative=(value)=>Number.isSafeInteger(value)&&value>=0;

export function progressOf(state){
  if(!state||!['bal','fame','wagered','best'].every(key=>nonnegative(state[key])))throw Error('partie-invalide');
  const played=Object.fromEntries(games.filter(name=>nonnegative(state.played?.[name])&&state.played[name]>0)
    .map(name=>[name,state.played[name]]));
  const log=(Array.isArray(state.log)?state.log:[]).filter(entry=>entry&&games.includes(entry.g)&&Number.isSafeInteger(entry.d))
    .slice(0,10).map(({g,d})=>({g,d}));
  const equipment={tenue:true,gants:state.equipment?.gants===true,broche:state.equipment?.broche===true};
  const day=state.daily?.gants;
  const daily=typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)?{gants:day}:{};
  return {bal:state.bal,fame:state.fame,wagered:state.wagered,best:state.best,equipment,daily,played,log};
}

export const serialize=state=>JSON.stringify({v:1,game:'tavern-to-crown',progress:progressOf(state)});
export function decode(content){
  const raw=JSON.parse(content);
  if(raw?.v!==1||raw.game!=='tavern-to-crown')throw Error('partie-invalide');
  return progressOf(raw.progress);
}
export function pristine(progress){
  return progress.bal===120&&progress.fame===0&&progress.wagered===0&&progress.best===0&&progress.log.length===0
    &&!progress.equipment.gants&&!progress.equipment.broche&&!Object.keys(progress.played).length&&!Object.keys(progress.daily).length;
}
export function decide(local,remote,base){
  if(!remote)return 'upload';
  if(local===remote)return 'current';
  if(base===remote)return 'upload';
  if(base===local||pristine(decode(local)))return 'download';
  return 'conflict';
}
