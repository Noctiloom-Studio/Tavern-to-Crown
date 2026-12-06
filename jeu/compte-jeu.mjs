import {decode,decide,pristine,serialize} from './progression.mjs';

const library='https://noctiloom-studio.github.io/';
const firebase='https://www.gstatic.com/firebasejs/10.14.1/';
const gameId='tavern-to-crown';
const game=window.TavernSave;
const $=id=>document.getElementById(id);
const conflictDialog=$('save-conflict');
const importDialog=$('import-confirm');
const fmt=value=>value.toLocaleString('fr-FR');
let account,backend,uid=null,baseline=null,conflict=null,running=null,timer;
let connectionWork=false,importCandidate=null;
let status='Sauvegarde sur cet appareil';
const storageKey=(kind,owner=uid)=>`${gameId}:${kind}:${owner??'invite'}`;
const currentUser=()=>backend?.auth.currentUser?.uid??null;

function loadScript(filename){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=new URL(filename,library);
    script.onload=resolve;
    script.onerror=()=>{script.remove();reject(Error('bibliotheque-indisponible'))};
    document.head.append(script);
  });
}

function update(message=status){
  status=message;
  const connected=account?.etat().connecte??false;
  const busy=connectionWork||Boolean(running)||game.inRound();
  const profile=connected?window.NoctiloomProfil?.obtenir():null;
  $('account-name').textContent=profile?`Profil Noctiloom · ${profile.pseudo}`:'Profil Noctiloom Studio';
  $('account-status').textContent=status;
  $('account-connect').hidden=connected;
  $('account-connect').disabled=busy;
  $('account-disconnect').hidden=!connected;
  $('account-disconnect').disabled=busy;
  $('account-resync').hidden=!connected;
  $('account-resync').disabled=busy;
  $('keep-local').disabled=busy;
  $('keep-cloud').disabled=busy;
  $('save-export').disabled=busy;
  $('save-import').disabled=busy;
  $('import-apply').disabled=busy;
  $('account-resync').textContent=conflict?'Choisir une sauvegarde':'Synchroniser';
  try{$('account-previous').hidden=!localStorage.getItem(storageKey('copie-precedente'))}
  catch{$('account-previous').hidden=true}
}

function schedule(delay=600){
  clearTimeout(timer);
  timer=setTimeout(()=>synchronize(),delay);
}

async function connectBackend(){
  if(backend)return backend;
  const [app,auth,firestore]=await Promise.all([
    import(firebase+'firebase-app.js'),
    import(firebase+'firebase-auth.js'),
    import(firebase+'firebase-firestore.js')
  ]);
  const sdkApp=app.getApp();
  backend={auth:auth.getAuth(sdkApp),f:firestore,db:firestore.getFirestore(sdkApp)};
  auth.onAuthStateChanged(backend.auth,()=>schedule(0));
  return backend;
}

let loadingAccount;
function loadAccount(){
  if(account)return Promise.resolve(account);
  if(!loadingAccount){
    loadingAccount=(async()=>{
      if(!window.NoctiloomProfil)await loadScript('noctiloom-profil.js');
      if(!window.NoctiloomCompte)await loadScript('noctiloom-compte.js');
      account=window.NoctiloomCompte;
      account.init();
      return account;
    })().catch(error=>{loadingAccount=null;throw error});
  }
  return loadingAccount;
}

function readRecord(snapshot){
  if(!snapshot.exists())return null;
  const {contenu,maj}=snapshot.data();
  if(typeof contenu!=='string'||!Number.isSafeInteger(maj)||maj<0)throw Error('partie-invalide');
  decode(contenu);
  return {contenu,maj};
}
const sameRecord=(left,right)=>left?.contenu===right?.contenu&&left?.maj===right?.maj;

function mark(content,owner){
  localStorage.setItem(storageKey('synchro',owner),content);
  if(uid===owner)baseline=content;
}
function keepCopy(content,owner){
  if(content&&!pristine(decode(content)))localStorage.setItem(storageKey('copie-precedente',owner),content);
}

async function writeRecord(owner,ref,expected,content){
  const {f,db}=backend;
  await f.runTransaction(db,async transaction=>{
    if(currentUser()!==owner)throw Error('compte-change');
    const remote=readRecord(await transaction.get(ref));
    if(!sameRecord(remote,expected))throw Error('partie-modifiee');
    transaction.set(ref,{contenu:content,maj:Math.max(Date.now(),(remote?.maj??0)+1)});
  });
  mark(content,owner);
}

function showConflict(){
  if(!conflict||game.inRound()||conflictDialog.open)return;
  const describe=content=>{
    const progress=decode(content);
    return `${fmt(progress.fame)} renommée · ${fmt(progress.bal)} pièces`;
  };
  $('save-conflict-local').textContent='Cet appareil · '+describe(conflict.local);
  $('save-conflict-cloud').textContent='Ton compte · '+describe(conflict.remote.contenu);
  conflictDialog.showModal();
}

async function sync(choice){
  if(game.inRound()){
    update('Synchronisation après la manche.');
    return;
  }
  const connected=account?.etat().connecte??false;
  if(connected)await connectBackend();
  const owner=connected?currentUser():null;
  if(owner!==uid){
    game.select(owner);
    uid=owner;
    baseline=owner?localStorage.getItem(storageKey('synchro',owner)):null;
    conflict=null;
    if(conflictDialog.open)conflictDialog.close();
    if(importDialog.open)importDialog.close();
  }
  if(!owner){
    update('Sauvegarde sur cet appareil');
    return;
  }
  update('Synchronisation…');
  const {f,db}=backend;
  const ref=f.doc(db,'parties',owner,'jeux',gameId);
  const remote=readRecord(await f.getDocFromServer(ref));
  if(currentUser()!==owner){schedule(0);return}
  if(game.inRound()){update('Synchronisation après la manche.');return}
  const local=serialize(game.get());
  const remoteContent=remote?serialize(decode(remote.contenu)):null;
  let action=decide(local,remoteContent,baseline);
  if(choice&&conflict?.owner===owner&&sameRecord(conflict.remote,remote)&&conflict.local===local){
    action=choice;
    if(choice==='upload')keepCopy(remoteContent,owner);
  }
  if(action==='conflict'){
    conflict={owner,local,remote};
    update('Deux parties différentes. Choisis laquelle garder.');
    if(choice)showConflict();
    return;
  }
  conflict=null;
  if(conflictDialog.open)conflictDialog.close();
  if(action==='upload')await writeRecord(owner,ref,remote,local);
  if(action==='download'){
    keepCopy(local,owner);
    game.install(decode(remote.contenu));
    mark(remoteContent,owner);
  }
  if(action==='current')mark(local,owner);
  update('Sauvegarde synchronisée');
}

function synchronize(choice){
  if(running)return running;
  running=sync(choice).catch(error=>{
    if(error.message==='partie-modifiee'||error.message==='compte-change'){schedule(0);return}
    const message=error.message==='partie-invalide'
      ? 'Sauvegarde du compte illisible. La partie locale est conservée.'
      : 'Synchronisation indisponible. La partie reste sur cet appareil.';
    update(message);
  }).finally(()=>{running=null;update()});
  update();
  return running;
}

$('account-connect').onclick=async()=>{
  if(game.inRound()||connectionWork)return;
  connectionWork=true;update('Ouverture du compte Google…');
  try {
    const client=await loadAccount();
    const result=await client.connecter();
    if(result.ok)await synchronize();
    else if(result.raison==='domaine')update('Connexion Google indisponible sur ce domaine. Ouvre le jeu sur GitHub Pages.');
    else if(result.raison==='bloque')update('Fenêtre Google bloquée. Autorise-la et réessaie.');
    else if(result.raison==='annule')update('Sauvegarde sur cet appareil');
    else update('Connexion Google indisponible. La partie locale est conservée.');
  }catch{update('Compte Noctiloom indisponible. La partie locale est conservée.')}
  finally{connectionWork=false;update()}
};
$('account-disconnect').onclick=async()=>{
  if(game.inRound()||connectionWork)return;
  connectionWork=true;update();
  try{
    await synchronize();
    const result=await account.deconnecter();
    if(result.ok)await synchronize();
    else update('Déconnexion indisponible.');
  }catch{update('Déconnexion indisponible.')}
  finally{connectionWork=false;update()}
};
$('account-resync').onclick=async()=>{
  if(!conflict)await synchronize();
  showConflict();
};
$('keep-local').onclick=()=>synchronize('upload');
$('keep-cloud').onclick=()=>synchronize('download');
function downloadSave(content,filename){
  const url=URL.createObjectURL(new Blob([content],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;link.download=filename;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('account-previous').onclick=()=>{
  const content=localStorage.getItem(storageKey('copie-precedente'));
  if(content)downloadSave(content,'tavern-to-crown-copie.json');
};
$('save-export').onclick=()=>{
  if(game.inRound())return;
  downloadSave(serialize(game.get()),'tavern-to-crown.json');
};
$('save-import').onclick=()=>$('save-file').click();
$('save-file').onchange=async event=>{
  const file=event.target.files?.[0];
  event.target.value='';
  if(!file||game.inRound())return;
  const owner=uid;
  try{
    if(file.size>65536)throw Error('partie-invalide');
    const progress=decode(await file.text());
    if(owner!==uid||game.inRound())return;
    importCandidate={owner,progress};
    $('import-preview').textContent=`${fmt(progress.fame)} renommée · ${fmt(progress.bal)} pièces`;
    $('import-impact').textContent=uid
      ? 'La progression importée pourra être synchronisée avec ton compte. Une copie de cette partie sera conservée.'
      : 'La progression importée remplacera la partie locale. Une copie de cette partie sera conservée.';
    importDialog.showModal();
  }catch{update('Fichier de sauvegarde Tavern to Crown invalide.')}
};
$('import-apply').onclick=()=>{
  if(!importCandidate||importCandidate.owner!==uid||game.inRound()||running)return;
  try {
    keepCopy(serialize(game.get()),uid);
    game.install(importCandidate.progress);
    importDialog.close();
    update(uid?'Partie importée · synchronisation en attente.':'Partie importée sur cet appareil.');
    if(uid)schedule(0);
  }catch{update('Importation indisponible. La partie locale est conservée.')}
};
importDialog.addEventListener('close',()=>{importCandidate=null});

window.addEventListener('tavern:save',()=>{
  update();
  if(account?.etat().connecte||uid)schedule();
});
window.addEventListener('noctiloom:compte',()=>{
  const connected=account?.etat().connecte??false;
  update();
  if(connected!==Boolean(uid)||backend&&currentUser()!==uid)schedule(0);
});
window.addEventListener('noctiloom:profil',()=>update());
window.addEventListener('online',()=>{if(account?.etat().connecte)schedule(0)});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&account?.etat().connecte)schedule(0);
});
function restoreAccount(){
  update('Vérification du profil Noctiloom…');
  loadAccount().catch(()=>update('Compte Noctiloom indisponible. La partie locale est conservée.'));
}
window.addEventListener('storage',event=>{
  if(event.key==='noctiloom:compte'&&event.newValue==='1'&&!account)restoreAccount();
});
try{
  if(localStorage.getItem('noctiloom:compte')==='1')restoreAccount();
}catch{}
