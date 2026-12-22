"""Open a newly added original Flickr photo in the actual packaged Android UI."""
import hashlib,json,re,subprocess,time,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from android_ui import dump_ui,find_visible
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'demo/recipe-photo-fill';PKG='com.dolaptanevar.app'
OUT.mkdir(parents=True,exist_ok=True)
ADB=str(Path.home()/'AppData/Local/Android/Sdk/platform-tools/adb.exe')
def adb(*args):
 result=subprocess.run([ADB,'-s','emulator-5560',*args],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=25)
 assert result.returncode==0,result.stderr
 return result.stdout

SCREEN_W,SCREEN_H=map(int,re.search(r'(\d+)x(\d+)',adb('shell','wm','size')).groups())
def ui():
 return dump_ui(ADB,'emulator-5560','/sdcard/new-recipe-photo.xml')
def bounds(node):return list(map(int,re.findall(r'\d+',node.get('bounds'))))
def find(label,scroll=False):
 return find_visible(ADB,'emulator-5560','/sdcard/new-recipe-photo.xml',label=label)
def click(node):
 x1,y1,x2,y2=bounds(node);adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2));time.sleep(.6)
apk=ROOT/'android/app/build/outputs/apk/demo/app-demo.apk'
review=json.loads((ROOT/'scripts/new-recipe-photo-source.json').read_text(encoding='utf-8'))
with zipfile.ZipFile(apk) as package:
 for item in review['applied']:
  assert package.read('assets/public'+item['src'])==(ROOT/'public'/item['src'].lstrip('/')).read_bytes()
adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',PKG+'/.MainActivity');click(find('Tarifler'))
entry=find_visible(ADB,'emulator-5560','/sdcard/new-recipe-photo.xml',class_name='android.widget.EditText')
click(entry);adb('shell','input','text','Samoa');adb('shell','input','keyevent','4');time.sleep(.5)
click(find('Tarife göz at',True));assert any('Pani popo' in node.get('text','') for node in ui().iter('node'))
photo=subprocess.run([ADB,'-s','emulator-5560','exec-out','screencap','-p'],capture_output=True,timeout=20)
assert photo.returncode==0;(OUT/'android-new-photo.png').write_bytes(photo.stdout)
(OUT/'android-results.json').write_text(json.dumps({'status':'pass','apk_sha256':hashlib.sha256(apk.read_bytes()).hexdigest(),'checks':['All 28 reviewed photo bytes are embedded in the APK','New Samoan Pani popo photo opens in the packaged Android detail view'],'screenshot':'android-new-photo.png'},ensure_ascii=False,indent=2),encoding='utf-8')
print('PASS packaged new photo screen and all 28 embedded source image bytes',flush=True)
