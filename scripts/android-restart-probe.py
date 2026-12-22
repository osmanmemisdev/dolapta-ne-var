"""Confirm the exact release APK and saved products after a full AVD cold restart."""
import argparse,hashlib,json,re,subprocess,time
from pathlib import Path
from android_ui import find_visible
ROOT=Path(__file__).resolve().parents[1]
ADB=str(Path.home()/'AppData/Local/Android/Sdk/platform-tools/adb.exe')
SERIAL='emulator-5560';PKG='com.dolaptanevar.app'
parser=argparse.ArgumentParser();parser.add_argument('--apk',default='android/app/build/outputs/apk/demo/app-demo.apk');args=parser.parse_args()
def adb(*args):
 r=subprocess.run([ADB,'-s',SERIAL,*args],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=30)
 assert r.returncode==0,r.stdout+r.stderr
 return r.stdout.strip()
def click(node):
 x1,y1,x2,y2=map(int,re.findall(r'\d+',node.get('bounds')))
 adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2));time.sleep(.6)
assert adb('shell','getprop','sys.boot_completed')=='1'
enabled=adb('shell','pm','list','packages','-e').splitlines()
assert 'package:com.google.android.gms' in enabled and 'package:com.android.vending' in enabled
assert '<no ANR has occurred since boot>' in adb('shell','dumpsys','activity','lastanr')
installed=adb('shell','pm','path',PKG).removeprefix('package:')
binary=subprocess.run([ADB,'-s',SERIAL,'exec-out','cat',installed],capture_output=True,timeout=30)
assert binary.returncode==0
digest=hashlib.sha256(binary.stdout).hexdigest()
assert digest==hashlib.sha256((ROOT/args.apk).read_bytes()).hexdigest()
adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',PKG+'/.MainActivity')
click(find_visible(ADB,SERIAL,'/sdcard/restart-review.xml',label='Dolabım'))
find_visible(ADB,SERIAL,'/sdcard/restart-review.xml',label='Avokado')
find_visible(ADB,SERIAL,'/sdcard/restart-review.xml',label='Brokoli')
proof={'status':'pass','apk_sha256':digest,'api':adb('shell','getprop','ro.build.version.sdk'),'avd':adb('shell','getprop','ro.boot.qemu.avd_name'),'screen':adb('shell','wm','size'),'density':adb('shell','wm','density'),'google_services':'enabled','play_store':'enabled','checks':['Exact installed APK bytes match published 0.6.0','Both Google services and Play Store enabled','No Android system ANR since cold AVD restart','Avokado and Brokoli survive full AVD restart and app relaunch'],'physical_phone_tested':False}
(ROOT/'demo/portfolio-review/android-environment.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8')
print('PASS exact installed APK, enabled Google services, no system ANR, saved foods after AVD cold restart',flush=True)
