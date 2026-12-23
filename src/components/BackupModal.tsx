import {useEffect,useRef,useState} from 'react'
import {Capacitor,registerPlugin} from '@capacitor/core'
import {parseBackup} from '../userData'
import type {UserData} from '../userData'
import {decryptBackup,encryptBackup,isEncryptedBackup,MAX_ENCRYPTED_BACKUP_BYTES} from '../backupEncryption'
import Icon from './Icon'

const documents=registerPlugin<{save(options:{text:string;name:string}):Promise<{cancelled?:boolean}>;open():Promise<{text?:string;cancelled?:boolean}>}>('BackupDocuments')
export default function BackupModal({data,onRestore,onClose}:{data:UserData;onRestore:(data:UserData)=>boolean;onClose:()=>void}){
 const input=useRef<HTMLInputElement>(null)
 const mounted=useRef(true)
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[])
 const [pending,setPending]=useState<UserData|null>(null),[sealed,setSealed]=useState<string|null>(null)
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[legacy,setLegacy]=useState(false)
 const [password,setPassword]=useState(''),[repeat,setRepeat]=useState(''),[unlockPassword,setUnlockPassword]=useState('')
 function resetImport(){setPending(null);setSealed(null);setUnlockPassword('');setLegacy(false);setMessage('')}
 function selected(text:string){
  resetImport()
  if(isEncryptedBackup(text))setSealed(text)
  else{setPending(parseBackup(text));setLegacy(true)}
 }
 async function save(){
  setMessage('')
  if(password!==repeat){setMessage('Parolalar aynı olmalı.');return}
  setBusy(true)
  try{
   const text=await encryptBackup(data,password),name=`dolapta-ne-var-sifreli-${new Date().toISOString().slice(0,10)}.json`
   if(!mounted.current)return
   setPassword('');setRepeat('')
   if(Capacitor.isNativePlatform()){
    const result=await documents.save({text,name});setMessage(result.cancelled?'Kaydetme iptal edildi.':'Şifreli yedek dosyan kaydedildi.')
   }else{
    const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setMessage('Şifreli yedek indirme işlemi başlatıldı.')
   }
  }catch(error){setMessage(error instanceof Error?error.message:'Şifreli yedek kaydedilemedi.')}
  finally{setBusy(false)}
 }
 async function open(){
  resetImport()
  if(!Capacitor.isNativePlatform()){input.current?.click();return}
  setBusy(true)
  try{const result=await documents.open();if(result.text)selected(result.text);else setMessage('Dosya seçimi iptal edildi.')}
  catch(error){setMessage(error instanceof Error?error.message:'Dosya açılamadı.')}
  finally{setBusy(false)}
 }
 async function unlock(){
  if(!sealed)return
  setBusy(true);setMessage('')
  try{setPending(await decryptBackup(sealed,unlockPassword));setSealed(null)}
  catch(error){setMessage(error instanceof Error?error.message:'Yedek açılamadı.')}
  finally{setUnlockPassword('');setBusy(false)}
 }
 return <div className="modal-backdrop"><section className="modal-sheet backup-modal" role="dialog" aria-modal="true" aria-labelledby="backup-title" aria-busy={busy}>
  <div className="modal-header"><h2 id="backup-title">Yedekleme ve geri yükleme</h2><button className="icon-button" aria-label="Kapat" onClick={onClose} disabled={busy}><Icon name="close"/></button></div>
  <p>Dolabını, favorilerini, alışveriş listeni, haftalık planını ve tercihlerini parolalı bir dosyada sakla.</p>
  <p className="form-note">Parolan kaydedilmez. Unutursan yedeğini açamayız; parola yöneticinde saklayabilirsin. Aktif pişirme oturumu yedeğe dahil edilmez.</p>
  <form className="backup-password-form" onSubmit={event=>{event.preventDefault();void save()}}>
   <label>Yedek parolası<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={password} onChange={e=>setPassword(e.target.value)} disabled={busy}/></label>
   <label>Parolayı tekrar yaz<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={repeat} onChange={e=>setRepeat(e.target.value)} disabled={busy}/></label>
   <p className="form-note">En az 12 karakterlik, uzun ve benzersiz bir parola seç.</p>
   <button className="primary-button" type="submit" disabled={busy}>{busy?'İşlem sürüyor…':'Şifreli yedeği kaydet'}</button>
  </form>
  <button className="recipe-plan-action" onClick={()=>void open()} disabled={busy}>Yedek dosyası seç</button>
  <input ref={input} hidden type="file" accept=".json,application/json" onChange={async e=>{
   const file=e.target.files?.[0];e.target.value='';if(!file)return;resetImport();setBusy(true)
   try{if(file.size>MAX_ENCRYPTED_BACKUP_BYTES)throw Error('Dosya en fazla 2 MB olabilir.');selected(await file.text())}
   catch(error){setMessage(error instanceof Error?error.message:'Dosya okunamadı.')}
   finally{setBusy(false)}
  }}/>
  {sealed&&<form className="backup-password-form backup-unlock" onSubmit={event=>{event.preventDefault();void unlock()}}>
   <h3>Şifreli yedeği aç</h3><label>Yedeğin parolası<input type="password" autoComplete="off" maxLength={128} required value={unlockPassword} onChange={e=>setUnlockPassword(e.target.value)} disabled={busy}/></label>
   <button className="primary-button" disabled={busy}>{busy?'Açılıyor…':'Yedeğin kilidini aç'}</button>
  </form>}
  {pending&&<div className="backup-preview"><h3>Yedeği kontrol et</h3>
   {legacy&&<p role="note">Bu eski yedek şifreli değil. Geri yükledikten sonra yeni parolalı bir yedek oluştur. Eski dosyanın kopyaları kendiliğinden şifrelenmez.</p>}
   <p>{pending.foods.length} ürün · {pending.favoriteIds.length} favori · {pending.shoppingItems.length} alışveriş maddesi · {Object.keys(pending.mealPlan).length} plan</p>
   <p>Geri yüklemek mevcut kayıtlarının yerini alır. Önce kendi şifreli yedeğini kaydedebilirsin.</p>
   <button className="primary-button" disabled={busy} onClick={()=>{if(onRestore(pending)){setPending(null);setMessage('Yedeğin geri yüklendi.')}else setMessage('Kayıt alanına yazılamadı; geri yükleme tamamlanamadı.')}}>Mevcut kayıtları yedekle değiştir</button>
   <button className="recipe-plan-action" disabled={busy} onClick={resetImport}>Vazgeç</button>
  </div>}
  {message&&<p role="status">{message}</p>}
 </section></div>
}
