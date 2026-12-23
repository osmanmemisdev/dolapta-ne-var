"""Native document picker roundtrip and cooking-session persistence on the demo APK."""
import hashlib,json,re,subprocess,time
from pathlib import Path
from android_ui import dump_ui,find_visible
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'demo/backup-timer-review';OUT.mkdir(parents=True,exist_ok=True)
ADB=str(Path.home()/'AppData/Local/Android/Sdk/platform-tools/adb.exe');SERIAL='emulator-5560';PKG='com.dolaptanevar.app'
def adb(*args):
 r=subprocess.run([ADB,'-s',SERIAL,*args],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=30);assert r.returncode==0,r.stdout+r.stderr
 return r.stdout
def ui():return dump_ui(ADB,SERIAL,'/sdcard/backup-timer-review.xml')
def find(label):return find_visible(ADB,SERIAL,'/sdcard/backup-timer-review.xml',label=label)
def click(n):
 x1,y1,x2,y2=map(int,re.findall(r'\d+',n.get('bounds')));adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2));time.sleep(.6)
def labels():return [n.get('text','') for n in ui().iter('node') if n.get('text')]
def launch():adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',PKG+'/.MainActivity')
def pick_document(label):
 node=find(label);root=ui();parents={c:p for p in root.iter() for c in p}
 node=next(n for n in root.iter('node') if n.get('text')==label)
 chosen=node
 while node in parents:
  node=parents[node]
  if node.get('clickable')=='true':chosen=node;break
  if node.get('class')=='android.widget.RelativeLayout':
   x1,y1,x2,y2=map(int,re.findall(r'\d+',node.get('bounds')))
   if y2-y1>180:chosen=node;break
 click(chosen)
checks=[]
if any('documentsui' in n.get('package','') for n in ui().iter('node')) and 'SAVE' not in labels():adb('shell','input','keyevent','4')
before_files=set(adb('shell','ls','/sdcard/Download').splitlines())
if 'SAVE' not in labels():
 launch();click(find('Uygulama hakkında'));click(find('Yedekleme ve geri yükleme'));click(find('Yedeği dosyaya kaydet'))
click(next(n for n in ui().iter('node') if n.get('text')=='SAVE'))
time.sleep(1)
root=ui()
replace=next((n for n in root.iter('node') if n.get('text') in ['REPLACE','Replace']),None)
if replace:click(replace)
find('Yedek dosyan kaydedildi.')
after_files=set(adb('shell','ls','/sdcard/Download').splitlines())
created=[name for name in after_files-before_files if name.endswith('.json')];assert len(created)==1,created
adb('pull','/sdcard/Download/'+created[0],str(OUT/'native-export.json'))
exported=json.loads((OUT/'native-export.json').read_text(encoding='utf-8'));assert exported['app']=='dolapta-ne-var' and exported['schemaVersion']==1
assert set(exported['data'])=={'foods','savedCount','favoriteIds','shoppingItems','mealPlan','experience'}
checks.append('Android SAF save creates readable versioned JSON with all six groups');print('PASS native file export',flush=True)
adb('push',str(OUT/'roundtrip.json'),'/sdcard/Download/dolapta-test-import.json')
click(find('Yedek dosyası seç'));pick_document('dolapta-test-import.json');find('1 ürün');click(find('Mevcut kayıtları yedekle değiştir'));find('Yedeğin geri yüklendi.')
click(find('Yedek dosyası seç'));adb('shell','input','keyevent','4');find('Dosya seçimi iptal edildi.')
launch();click(find('Dolabım'));find('Yedek domates')
checks.append('Android SAF import preview, explicit replacement, cancellation and persistence');print('PASS native import and persistence',flush=True)
if 'Oturumu bitir' in labels():click(find('Oturumu bitir'))
click(find('Tarifler'))
entry=find_visible(ADB,SERIAL,'/sdcard/backup-timer-review.xml',class_name='android.widget.EditText');click(entry);adb('shell','input','text','risotto');adb('shell','input','keyevent','4')
click(find('Tarife göz at'));find('Mantarlı risotto');click(find('Pişirmeye başla'));find('Kısa anlatım');click(find('Sonraki adım'));find('18:00');click(find('Başlat'));find('Duraklat')
before=time.monotonic();launch();click(find('Pişirmeye devam et'));find('Adım 2');find('Duraklat')
times=[t for t in labels() if re.fullmatch(r'\d{2}:\d{2}',t)];assert times,times
minutes,seconds=map(int,times[0].split(':'));remaining=minutes*60+seconds;assert 0<remaining<1080 and remaining>=1080-int(time.monotonic()-before)-20,remaining
click(find('Duraklat'));paused=next(t for t in labels() if re.fullmatch(r'\d{2}:\d{2}',t));launch();click(find('Pişirmeye devam et'));find(paused);find('Başlat')
checks.append('Running deadline advances over force-stop; step and paused timer survive relaunch');print('PASS native running and paused timer restoration',flush=True)
photo=subprocess.run([ADB,'-s',SERIAL,'exec-out','screencap','-p'],capture_output=True,timeout=20);assert photo.returncode==0;(OUT/'android-timer.png').write_bytes(photo.stdout)
click(find('Pişirme modunu kapat'));click(find('Kapat'));click(find('Oturumu bitir'));launch();assert not any('Pişirmeye devam et'==t for t in labels())
checks.append('Explicit session end stays cleared after relaunch')
apk=ROOT/'android/app/build/outputs/apk/demo/app-demo.apk'
(OUT/'android-results.json').write_text(json.dumps({'status':'pass','apk_sha256':hashlib.sha256(apk.read_bytes()).hexdigest(),'checks':checks},ensure_ascii=False,indent=2),encoding='utf-8')
print('PASS native backup and persistent cooking session',flush=True)
