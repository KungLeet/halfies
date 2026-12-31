'use strict'
// Only loaded by the CrazyGames distribution. The test launch never requests ads.
globalThis.RooftopHost=(()=>{
 const full=document.currentScript?.dataset.release==='full'
 let sdk=null,playing=false,allowed=false,muted=false,inAd=false,adPlaying=false,soundChanged=()=>{}
 const ready=(async()=>{
  try{
   const vendor=window.CrazyGames?.SDK
   if(!vendor)return
   let timer
   try{
    await Promise.race([vendor.init(),new Promise((_,reject)=>{timer=setTimeout(reject,9500)})])
   }finally{clearTimeout(timer)}
   if(!['crazygames','local'].includes(vendor.environment))return
   sdk=vendor
   const settings=v=>{muted=!!v?.muteAudio;soundChanged()}
   settings(sdk.game.settings)
   sdk.game.addSettingsChangeListener(settings)
   if(full){
    try{sdk.ad.hasAdblock().then(blocked=>{allowed=!blocked}).catch(()=>{})}catch{}
   }
  }catch{allowed=false}
 })()
 function active(value){
  if(!sdk||playing===value)return
  playing=value
  try{if(value)sdk.game.gameplayStart();else sdk.game.gameplayStop()}catch{}
 }
 function storage(key){
  try{
   if(sdk){const first=sdk.data.getItem(key)
    if(first===null){
     try{const old=localStorage.getItem(key);if(old)sdk.data.setItem(key,old)}catch{}
    }
    return sdk.data
   }
  }catch{}
  try{return localStorage}catch{return null}
 }
 function showReward(){
  if(!allowed||inAd)return Promise.resolve(false)
  inAd=true
  return new Promise(resolve=>{
   let done=false
   function finish(ok,err){
    if(done)return
    done=true;inAd=false
    if(['adblock','adsDisabled'].includes(err?.code))allowed=false
    if(adPlaying){adPlaying=false;soundChanged()}
    resolve(ok)
   }
   try{
    sdk.ad.requestAd('rewarded',{
     adStarted(){if(!done){adPlaying=true;soundChanged()}},
     adFinished(){finish(true)},
     adError(err){finish(false,err)}
    })
   }catch(err){finish(false,err)}
  })
 }
 const host={ready,active,storage,showReward,onMute(fn){soundChanged=fn;fn()},
  get muted(){return muted||adPlaying},get canReward(){return full&&allowed&&!inAd}}
 return host
})()
