"""Exercise the custom calendar on the actual installed Android demo."""
import hashlib,json,re,subprocess,time
from pathlib import Path
from xml.etree import ElementTree as ET
from android_ui import dump_ui
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'demo/portfolio-review';PKG='com.dolaptanevar.app'
OUT.mkdir(parents=True,exist_ok=True)
ADB=str(Path.home()/'AppData/Local/Android/Sdk/platform-tools/adb.exe')
def adb(*args):
 r=subprocess.run([ADB,'-s','emulator-5560',*args],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=30);assert r.returncode==0,r.stderr
 return r.stdout

SCREEN_W,SCREEN_H=map(int,re.search(r'(\d+)x(\d+)',adb('shell','wm','size')).groups())
def ui():
 return dump_ui(ADB,'emulator-5560','/sdcard/calendar-review.xml')
def bounds(n):return list(map(int,re.findall(r'\d+',n.get('bounds'))))
def find(label,scroll=False):
 for _ in range(9):
  ns=[n for n in ui().iter('node') if label in n.get('text','') or label in n.get('content-desc','')]
  ns=[n for n in ns if bounds(n)[3]>bounds(n)[1] and bounds(n)[2]>bounds(n)[0]]
  if ns:
   chosen=sorted(ns,key=lambda n:n.get('clickable')!='true')[0]
   if not scroll or (bounds(chosen)[1]+bounds(chosen)[3])/2<SCREEN_H*.78:return chosen
  if scroll:adb('shell','input','swipe',str(SCREEN_W//2),str(int(SCREEN_H*.78)),str(SCREEN_W//2),str(int(SCREEN_H*.30)),'350')
  time.sleep(.4)
 raise AssertionError(label)
def click(n):
 x1,y1,x2,y2=bounds(n);adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2));time.sleep(.6)
adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',PKG+'/.MainActivity')
click(find('Dolabım'));click(find('Ürün ekle'))
entry=next(n for n in ui().iter('node') if n.get('class')=='android.widget.EditText' and n.get('package')==PKG)
click(entry);adb('shell','input','text','Avokado');adb('shell','input','keyevent','4')
click(find('Tüketim tarihi',True));find('Sonraki ay',True);today=find('Bugün',True)
print('PASS native Turkish calendar is visible and scrollable',flush=True)
shot=subprocess.run([ADB,'-s','emulator-5560','exec-out','screencap','-p'],capture_output=True,timeout=25)
assert shot.returncode==0;(OUT/'android-calendar.png').write_bytes(shot.stdout)
click(today);click(find('Dolabıma ekle'))
saved=ui();visible=[n.get('text','') for n in saved.iter('node')]
assert 'Yeni ürün ekle' not in visible and any('Avokado' in text for text in visible),visible
print('PASS native today selection and saved food',flush=True)
adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',PKG+'/.MainActivity');click(find('Dolabım'));find('Avokado',True)
apk=ROOT/'android/app/build/outputs/apk/demo/app-demo.apk'
(OUT/'android-results.json').write_text(json.dumps({'status':'pass','apk_sha256':hashlib.sha256(apk.read_bytes()).hexdigest(),'checks':['Custom Turkish calendar opens on actual Android','Today selection and food submission','Food remains after force-stop and relaunch'],'screenshot':'android-calendar.png'},ensure_ascii=False,indent=2),encoding='utf-8')
print('PASS actual Android calendar, date selection and saved food',flush=True)
