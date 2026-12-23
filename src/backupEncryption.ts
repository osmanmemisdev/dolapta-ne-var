import {backupText,MAX_BACKUP_BYTES,parseBackup} from './userData'
import type {UserData} from './userData'

export const MAX_ENCRYPTED_BACKUP_BYTES=2_000_000
const ITERATIONS=600_000
const aad=new TextEncoder().encode('dolapta-ne-var:backup:v2')
type Envelope={app:'dolapta-ne-var';schemaVersion:2;encryption:{algorithm:'AES-256-GCM';kdf:'PBKDF2-SHA256';iterations:600000;salt:string;iv:string};ciphertext:string}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
function base64(bytes:Uint8Array){let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text)}
function decode(value:unknown,max:number):Uint8Array<ArrayBuffer>{
 if(typeof value!=='string'||value.length>Math.ceil(max/3)*4||value.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(value))throw Error('Yedek biçimi desteklenmiyor.')
 let text:string;try{text=atob(value)}catch{throw Error('Yedek biçimi desteklenmiyor.')}
 const bytes=Uint8Array.from(text,c=>c.charCodeAt(0));if(bytes.length>max||base64(bytes)!==value)throw Error('Yedek biçimi desteklenmiyor.');return bytes
}
function envelope(text:string):Envelope {
 if(new TextEncoder().encode(text).length>MAX_ENCRYPTED_BACKUP_BYTES)throw Error('Dosya en fazla 2 MB olabilir.')
 let v:unknown;try{v=JSON.parse(text)}catch{throw Error('Dosya geçerli bir yedek değil.')}
 if(!record(v)||v.app!=='dolapta-ne-var'||v.schemaVersion!==2||!record(v.encryption)||v.encryption.algorithm!=='AES-256-GCM'||v.encryption.kdf!=='PBKDF2-SHA256'||v.encryption.iterations!==ITERATIONS)throw Error('Şifreli yedek biçimi desteklenmiyor.')
 if(decode(v.encryption.salt,16).length!==16||decode(v.encryption.iv,12).length!==12||decode(v.ciphertext,MAX_BACKUP_BYTES+16).length<16)throw Error('Şifreli yedek biçimi desteklenmiyor.')
 return v as Envelope
}
export function isEncryptedBackup(text:string){
 if(new TextEncoder().encode(text).length>MAX_ENCRYPTED_BACKUP_BYTES)throw Error('Dosya en fazla 2 MB olabilir.')
 let value:unknown;try{value=JSON.parse(text)}catch{throw Error('Dosya geçerli bir yedek değil.')}
 if(record(value)&&value.schemaVersion===1)return false
 envelope(text);return true
}
async function key(password:string,salt:Uint8Array<ArrayBuffer>){
 if(!globalThis.crypto?.subtle)throw Error('Bu ortam şifreli yedeklemeyi desteklemiyor. Uygulamayı veya güvenli bağlantıyı kullan.')
 if(password.length===0||password.length>128)throw Error('Parola 1–128 karakter olmalı.')
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITERATIONS,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
export async function encryptBackup(data:UserData,password:string){
 if(password.length<12||password.length>128)throw Error('Yedek parolan en az 12, en fazla 128 karakter olmalı.')
 const plaintext=new TextEncoder().encode(backupText(data));if(plaintext.length>MAX_BACKUP_BYTES)throw Error('Yedeklenecek kayıtlar çok büyük.')
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad,tagLength:128},await key(password,salt),plaintext)
 return JSON.stringify({app:'dolapta-ne-var',schemaVersion:2,encryption:{algorithm:'AES-256-GCM',kdf:'PBKDF2-SHA256',iterations:ITERATIONS,salt:base64(salt),iv:base64(iv)},ciphertext:base64(new Uint8Array(ciphertext))} satisfies Envelope)
}
export async function decryptBackup(text:string,password:string):Promise<UserData>{
 const v=envelope(text),salt=decode(v.encryption.salt,16),iv=decode(v.encryption.iv,12),ciphertext=decode(v.ciphertext,MAX_BACKUP_BYTES+16)
 const derived=await key(password,salt)
 let plaintext:ArrayBuffer
 try{plaintext=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad,tagLength:128},derived,ciphertext)}catch{throw Error('Parola yanlış veya yedek dosyası bozulmuş. Kayıtların değiştirilmedi.')}
 return parseBackup(new TextDecoder('utf-8',{fatal:true}).decode(plaintext))
}
