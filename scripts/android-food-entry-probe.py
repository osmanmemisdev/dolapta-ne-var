"""Exercise food entry using the packaged non-debuggable Android UI."""
import json,re,subprocess,time
from pathlib import Path
from xml.etree import ElementTree as ET
from android_ui import dump_ui
ADB=str(Path.home()/'AppData/Local/Android/Sdk/platform-tools/adb.exe')
SERIAL='emulator-5560';PKG='com.dolaptanevar.app'
OUT=Path('demo/food-entry-review/android');OUT.mkdir(parents=True,exist_ok=True)
def adb(*args):
    result=subprocess.run([ADB,'-s',SERIAL,*args],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=25)
    assert result.returncode==0,result.stderr
    return result.stdout
def ui():
    return dump_ui(ADB,SERIAL,'/sdcard/food-entry-review.xml')
def bounds(node):return list(map(int,re.findall(r'\d+',node.get('bounds'))))
def click(node):
    x1,y1,x2,y2=bounds(node);assert x2>x1 and y2>y1
    adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2));time.sleep(.5)
def find(label):
    for _ in range(4):
        nodes=[n for n in ui().iter('node') if label in (n.get('text'),n.get('content-desc')) and n.get('clickable')=='true']
        if nodes:return nodes[0]
        time.sleep(.5)
    raise AssertionError(label)
def labels():return [n.get('text','') for n in ui().iter('node')]
def snapshot(name):
    result=subprocess.run([ADB,'-s',SERIAL,'exec-out','screencap','-p'],capture_output=True,timeout=20)
    assert result.returncode==0
    (OUT/f'{name}.png').write_bytes(result.stdout)
adb('shell','am','start','-W','-n',PKG+'/.MainActivity');time.sleep(1)
click(find('Dolabım'));click(find('Ürün ekle'))
snapshot('form')
root=ui();entry=next(n for n in root.iter('node') if n.get('class')=='android.widget.EditText' and n.get('package')==PKG)
click(entry);adb('shell','input','text','Brokoli');time.sleep(.8)
assert 'mInputShown=true' in adb('shell','dumpsys','input_method'),'Keyboard did not open'
save=find('Dolabıma ekle')
assert save.get('enabled')=='true'
webviews=[n for n in ui().iter('node') if n.get('class')=='android.webkit.WebView']
assert webviews and bounds(save)[3]<=max(bounds(n)[3] for n in webviews),'Save action outside visible WebView'
assert any('Sebze'==text for text in labels()),'Automatic category missing'
snapshot('keyboard');click(save)
assert 'Yeni ürün ekle' not in labels()
assert 'Brokoli' in labels(),'Saved food missing'
snapshot('saved')
adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',PKG+'/.MainActivity');time.sleep(1)
click(find('Dolabım'));assert 'Brokoli' in labels(),'Food missing after cold relaunch'
snapshot('reopened')
(OUT/'results.json').write_text(json.dumps({'status':'pass','checks':['packaged form','native keyboard open','save within visible WebView','automatic vegetable category','save while keyboard open','persistence after force-stop/relaunch']},indent=2),encoding='utf-8')
print('PASS Android food entry, keyboard layout, category and cold-launch persistence',flush=True)
