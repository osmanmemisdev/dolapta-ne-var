import argparse,hashlib,json,re,subprocess,sys,time,urllib.request
from pathlib import Path
from xml.etree import ElementTree as ET
sys.stdout.reconfigure(encoding='utf-8')
SDK=Path.home()/'AppData/Local/Android/Sdk'
ADB=str(SDK/'platform-tools/adb.exe')
parser=argparse.ArgumentParser(description='Bounded Android security tests on the isolated emulator')
parser.add_argument('--serial',default='emulator-5560')
parser.add_argument('--apk',default='demo/android/final/dolapta-ne-var-son-demo.apk')
parser.add_argument('--install',action='store_true')
args=parser.parse_args()
if not args.serial.startswith('emulator-'): parser.error('This test suite only targets emulators')
SERIAL=args.serial;PKG='com.dolaptanevar.app';OUT=Path('security-review/android-runtime');OUT.mkdir(parents=True,exist_ok=True)
results=[]
def adb(*args,timeout=25):
 r=subprocess.run([ADB,'-s',SERIAL,*map(str,args)],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=timeout)
 return r.returncode,(r.stdout+r.stderr).strip()
def check(name,fn):
 try:
  detail=fn();results.append({'name':name,'status':'pass','detail':detail});print('PASS',name,flush=True)
 except Exception as e:
  results.append({'name':name,'status':'fail','detail':str(e)});print('FAIL',name,str(e)[:200],flush=True)
def denied(*args):
 rc,out=adb(*args)
 assert any(t in out.lower() for t in ['permission denied','permission denial','not debuggable','securityexception']),out
 return {'exit':rc,'response':out[:1800]}
def ui():
 rc,out=adb('shell','uiautomator','dump','/sdcard/dolapta-ui.xml',timeout=20)
 assert rc==0,out
 rc,out=adb('shell','cat','/sdcard/dolapta-ui.xml');assert rc==0,out
 return ET.fromstring(out)
def labels(root):
 return [v for n in root.iter('node') for k in ['text','content-desc'] if (v:=n.get(k))]
def snapshot(name):
 data=subprocess.run([ADB,'-s',SERIAL,'exec-out','screencap','-p'],capture_output=True,timeout=20)
 assert data.returncode==0 and data.stdout.startswith(b'\x89PNG')
 (OUT/(name+'.png')).write_bytes(data.stdout)
def tap(label):
 root=ui(); nodes=[n for n in root.iter('node') if (n.get('text')==label or n.get('content-desc')==label) and n.get('clickable')=='true']
 assert nodes,('Button not found',label,labels(root))
 coords=list(map(int,re.findall(r'\d+',nodes[0].get('bounds'))));x1,y1,x2,y2=coords
 rc,out=adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2));assert rc==0,out
 time.sleep(.5)
def boot():
 rc,out=adb('shell','getprop','sys.boot_completed');assert rc==0 and out=='1',out
 rc,sdk=adb('shell','getprop','ro.build.version.sdk');rc,identity=adb('shell','id')
 assert 'uid=2000(shell)' in identity,identity
 return {'api':sdk,'caller':identity}
def launch():
 rc,out=adb('shell','am','start','-W','-n',PKG+'/.MainActivity');assert rc==0 and 'Status: ok' in out,out
 for _ in range(5):
  root=ui()
  if any('Merhaba' in s for s in labels(root)):
   snapshot('home');return 'Cold launch and home WebView visible'
  time.sleep(1)
 raise AssertionError('Home screen did not render')
def sockets():
 rc,pid=adb('shell','pidof',PKG);assert rc==0 and pid.strip().isdigit(),pid
 rc,port=adb('forward','tcp:0','localabstract:webview_devtools_remote_'+pid.strip());assert rc==0 and port.strip().isdigit(),port
 try:
  try:
   with urllib.request.urlopen('http://127.0.0.1:'+port.strip()+'/json/version',timeout=3) as response: body=response.read()
  except Exception as e: return {'app_pid':pid.strip(),'connection':'rejected/no DevTools response','response':type(e).__name__}
  raise AssertionError('WebView DevTools endpoint reachable: '+body[:100].decode(errors='replace'))
 finally: adb('forward','--remove','tcp:'+port.strip())
def intent():
 rc,out=adb('shell','am','start','-W','-n',PKG+'/.MainActivity','-a','android.intent.action.VIEW','-d','https://attacker.invalid/not-loaded');assert rc==0,out
 root=ui();assert any('Merhaba' in s for s in labels(root)),labels(root)
 rc,logs=adb('logcat','-d','-s','Capacitor:D','Capacitor/Console:V','AndroidRuntime:E')
 assert 'Loading app at https://attacker.invalid' not in logs
 snapshot('after-external-intent');return 'Explicit foreign VIEW intent left the packaged home UI intact'
def backflow():
 tap('Dolabım');assert 'Dolabım' in labels(ui())
 tap('Ürün ekle');root=ui();assert 'Yeni ürün ekle' in labels(root),labels(root);snapshot('add-keyboard')
 # IME may consume first BACK; allow one additional BACK to close the panel.
 adb('shell','input','keyevent','4');time.sleep(.5);root=ui()
 if 'Yeni ürün ekle' in labels(root):
  snapshot('add-keyboard-dismissed');adb('shell','input','keyevent','4');time.sleep(.5);root=ui()
 assert 'Yeni ürün ekle' not in labels(root) and 'Dolabım' in labels(root),labels(root)
 snapshot('pantry-after-back')
 adb('shell','input','keyevent','4');time.sleep(.5);root=ui();assert any('Merhaba' in s for s in labels(root)),labels(root)
 adb('shell','input','keyevent','4');time.sleep(.8)
 rc,top=adb('shell','dumpsys','activity','activities')
 resumed=[s for s in top.splitlines() if 'topResumedActivity=' in s or 'mResumedActivity:' in s]
 assert resumed and all(PKG not in s for s in resumed),resumed
 # Relaunch final APK for subsequent review.
 rc,out=adb('shell','am','start','-W','-n',PKG+'/.MainActivity');assert rc==0,out
 return {'panel':'closed without exiting app','page':'back returns home','home':'back exits','resumed_after_exit':resumed}
def logs():
 rc,pid=adb('shell','pidof',PKG);assert rc==0,pid
 rc,out=adb('logcat','-d','--pid='+pid.strip(),'-s','AndroidRuntime:E','Capacitor/Console:E')
 assert 'FATAL EXCEPTION' not in out and 'Uncaught' not in out,out[-1500:]
 return out[-600:] or 'No fatal/uncaught app errors in checked log channels'
if args.install:
 rc,out=adb('install','-r',str(Path(args.apk).resolve()),timeout=45)
 assert rc==0 and 'Success' in out,out
check('Android boot completed; test caller is unprivileged shell',boot)
check('Final APK launches and renders its actual home screen',launch)
check('run-as cannot assume the app UID',lambda:denied('shell','run-as',PKG,'id'))
check('Private application directory cannot be listed by shell',lambda:denied('shell','ls','/data/user/0/'+PKG))
check('Unexported FileProvider denies external read',lambda:denied('shell','content','read','--uri','content://'+PKG+'.fileprovider/shared_cache/test.txt'))
check('FileProvider traversal path is denied before file resolution',lambda:denied('shell','content','read','--uri','content://'+PKG+'.fileprovider/shared_cache/../../shared_prefs/test.xml'))
check('WebView does not expose its app DevTools socket',sockets)
check('Foreign URL intent cannot replace the packaged page',intent)
check('Native keyboard/panel/page/home back flow',backflow)
check('No fatal/uncaught app error in checked runtime logs',logs)
(OUT/'results.json').write_text(json.dumps({'serial':SERIAL,'package':PKG,'apk':args.apk,'apk_sha256':hashlib.sha256(Path(args.apk).read_bytes()).hexdigest(),'results':results},ensure_ascii=False,indent=2),encoding='utf-8')
if any(r['status']=='fail' for r in results):raise SystemExit(1)
