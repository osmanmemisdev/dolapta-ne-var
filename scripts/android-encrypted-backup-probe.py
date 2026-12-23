"""Exercise encrypted backups in the actual Android WebView and system document picker."""
import hashlib,json,re,subprocess,time
from pathlib import Path
from android_ui import dump_ui,find_visible
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'demo/encrypted-backup-review';OUT.mkdir(parents=True,exist_ok=True)
ADB=str(Path.home()/'AppData/Local/Android/Sdk/platform-tools/adb.exe');SERIAL='emulator-5560';PKG='com.dolaptanevar.app';PASSWORD='Only-a-test-passphrase-2026'
def adb(*args):
 r=subprocess.run([ADB,'-s',SERIAL,*args],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=30);assert r.returncode==0,r.stdout+r.stderr
 return r.stdout
def ui():return dump_ui(ADB,SERIAL,'/sdcard/encrypted-backup-review.xml')
def find(label):return find_visible(ADB,SERIAL,'/sdcard/encrypted-backup-review.xml',label=label)
def click(node):
 x1,y1,x2,y2=map(int,re.findall(r'\d+',node.get('bounds')));adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2));time.sleep(.6)
def fill(label,value):click(find(label));adb('shell','input','text',value);adb('shell','input','keyevent','4')
def launch():adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',PKG+'/.MainActivity')
def select_file(name):
 root=ui();toggle=next((n for n in root.iter('node') if n.get('content-desc')=='List view'),None)
 if toggle:click(toggle)
 find(name);root=ui();nodes=[n for n in root.iter('node') if n.get('text')==name]
 if not nodes:
  assert any(n.get('text')=='Şifreli yedeği aç' for n in root.iter('node'));return
 node=nodes[0];parents={c:p for p in root.iter() for c in p};chosen=node
 while node in parents:
  node=parents[node]
  if node.get('clickable')=='true':chosen=node;break
 click(chosen)
checks=[];launch();click(find('Uygulama hakkında'));click(find('Yedekleme ve geri yükleme'))
fill('Yedek parolası',PASSWORD);fill('Parolayı tekrar yaz',PASSWORD)
before=set(adb('shell','ls','/sdcard/Download').splitlines());click(find('Şifreli yedeği kaydet'))
click(next(n for n in ui().iter('node') if n.get('text')=='SAVE'));find('Şifreli yedek dosyan kaydedildi.')
created=[f for f in set(adb('shell','ls','/sdcard/Download').splitlines())-before if f.endswith('.json')];assert len(created)==1,created
adb('pull','/sdcard/Download/'+created[0],str(OUT/'android-encrypted.json'))
encrypted=json.loads((OUT/'android-encrypted.json').read_text(encoding='utf-8'));assert encrypted['schemaVersion']==2 and 'data' not in encrypted and 'ciphertext' in encrypted
assert PASSWORD not in json.dumps(encrypted)
checks.append('Android Web Crypto encryption and SAF export produce encrypted envelope without plaintext or password');print('PASS Android encrypted file export',flush=True)
adb('push',str(ROOT/'demo/backup-timer-review/roundtrip.json'),'/sdcard/Download/dolapta-encrypted-import.json')
click(find('Yedek dosyası seç'));select_file('dolapta-encrypted-import.json');find('Şifreli yedeği aç')
assert not any(n.get('text')=='Yedeği kontrol et' for n in ui().iter('node'))
fill('Yedeğin parolası','Incorrect-test-password');click(find('Yedeğin kilidini aç'));find('Parola yanlış veya yedek dosyası bozulmuş.')
assert not any(n.get('text')=='Yedeği kontrol et' for n in ui().iter('node'));checks.append('Wrong password gives no preview and does not restore data')
fill('Yedeğin parolası',PASSWORD);click(find('Yedeğin kilidini aç'));find('1 ürün');click(find('Mevcut kayıtları yedekle değiştir'));find('Yedeğin geri yüklendi.')
launch();click(find('Dolabım'));find('Yedek domates');checks.append('Browser-encrypted backup decrypts in Android and restores after explicit confirmation and relaunch')
apk=ROOT/'android/app/build/outputs/apk/demo/app-demo.apk'
(OUT/'android-results.json').write_text(json.dumps({'status':'pass','apk_sha256':hashlib.sha256(apk.read_bytes()).hexdigest(),'checks':checks,'physical_phone_tested':False},ensure_ascii=False,indent=2),encoding='utf-8')
print('PASS Android encrypted backup roundtrip',flush=True)
