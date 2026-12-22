"""Check both instruction experiences through the actual packaged Android UI."""
import hashlib,json,re,subprocess,time
from pathlib import Path
from xml.etree import ElementTree as ET
from android_ui import dump_ui,find_visible
ADB=str(Path.home()/'AppData/Local/Android/Sdk/platform-tools/adb.exe');SERIAL='emulator-5560';PKG='com.dolaptanevar.app'
OUT=Path('demo/world-recipes-review/android');OUT.mkdir(parents=True,exist_ok=True)
def adb(*args):
    result=subprocess.run([ADB,'-s',SERIAL,*args],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=25)
    assert result.returncode==0,result.stderr
    return result.stdout

SCREEN_W,SCREEN_H=map(int,re.search(r'(\d+)x(\d+)',adb('shell','wm','size')).groups())
def ui():
    return dump_ui(ADB,SERIAL,'/sdcard/world-recipes-review.xml')
def bounds(node):return list(map(int,re.findall(r'\d+',node.get('bounds'))))
def matches(root,label):
    return [n for n in root.iter('node') if (label in n.get('text','') or label in n.get('content-desc','')) and bounds(n)[3]>bounds(n)[1] and bounds(n)[2]>bounds(n)[0]]
def find(label,scroll=False):
    return find_visible(ADB,SERIAL,'/sdcard/world-recipes-review.xml',label=label)
def click(node):
    x1,y1,x2,y2=bounds(node);adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2));time.sleep(.6)
def text():return ' '.join(' '.join(n.get(key,'') for n in ui().iter('node') for key in ['text','content-desc']).split())
def snapshot(name):
    result=subprocess.run([ADB,'-s',SERIAL,'exec-out','screencap','-p'],capture_output=True,timeout=20)
    assert result.returncode==0
    (OUT/f'{name}.png').write_bytes(result.stdout)
adb('shell','am','force-stop',PKG)
adb('shell','am','start','-W','-n',PKG+'/.MainActivity');click(find('Tarifler'))
click(find('Dünya mutfağı'));click(find('Deneyimliyim'));snapshot('world-catalog')
print('PASS Android world catalog opens',flush=True)
entry=find_visible(ADB,SERIAL,'/sdcard/world-recipes-review.xml',class_name='android.widget.EditText')
click(entry);adb('shell','input','text','risotto');adb('shell','input','keyevent','4');time.sleep(.5)
click(find('Tarife göz at',True));assert 'Mantarlı risotto' in text()
click(find('Pişirmeye başla',True));assert 'Kısa anlatım' in text()
click(find('Sonraki adım'));assert '18:00' in text();snapshot('experienced-cooking')
click(find('Pişirme modunu kapat'));click(find('Yeni başlayanım'))
click(find('Pişirmeye başla',True));current=text()
assert 'Açıklamalı anlatım' in current and 'Mantarı kızart' in current and '05:00' in current,current
assert 'Nasıl anlarım?' in current
print('PASS Android both instruction modes and 5/18-minute timer positions',flush=True)
snapshot('beginner-cooking')
click(find('Pişirme modunu kapat'));click(find('Deneyimliyim'));click(find('Kapat'))
adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',PKG+'/.MainActivity');click(find('Tarifler'))
assert 'Malzemeler aynı; anlatım daha kısa.' in text(),'Experience preference was not retained'
print('PASS Android cooking preference survives restart',flush=True)
snapshot('preference-reopened')
assert '213 tarif' in text() and '195 ülke' in text(),'Expanded catalog count missing'
entry=find_visible(ADB,SERIAL,'/sdcard/world-recipes-review.xml',class_name='android.widget.EditText')
click(entry);adb('shell','input','text','Tuvalu');adb('shell','input','keyevent','4');time.sleep(.5)
click(find('Tarife göz at',True));assert 'Fekei' in text()
click(find('Yeni başlayanım'));click(find('Pişirmeye başla',True))
assert 'Ön hazırlık' in text() and 'taro' in text().lower()
click(find('Sonraki adım'));assert '35:00' in text();snapshot('new-country-cooking')
click(find('Pişirme modunu kapat'));click(find('Kapat'))
(OUT/'results.json').write_text(json.dumps({'status':'pass','apk_sha256':hashlib.sha256(Path('android/app/build/outputs/apk/demo/app-demo.apk').read_bytes()).hexdigest(),'checks':['world cuisine filter','short instruction experience','18-minute expert timer','detailed instruction experience','5-minute beginner timer at correct step','doneness guidance','preference after force-stop/relaunch','213 recipes / 195 countries in packaged UI','new Tuvalu recipe and 35-minute step timer']},ensure_ascii=False,indent=2),encoding='utf-8')
print('PASS Android 195-country catalog, new recipe, both instruction modes, timers and preference persistence',flush=True)
