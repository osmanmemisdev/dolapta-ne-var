"""Bounded UIAutomator retry for transient empty roots during cold WebView startup."""
import re,subprocess,time
from xml.etree import ElementTree as ET

def dump_ui(adb,serial,path):
 last='No UI hierarchy'
 for _ in range(6):
  try:
   result=subprocess.run([adb,'-s',serial,'shell','uiautomator','dump',path],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=15)
   last=(result.stdout+result.stderr).strip()
   if result.returncode==0 and 'dumped to:' in result.stdout:
    result=subprocess.run([adb,'-s',serial,'shell','cat',path],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=5)
    if result.returncode==0:
     root=ET.fromstring(result.stdout)
     if next(root.iter('node'),None) is not None:return root
  except (subprocess.TimeoutExpired,ET.ParseError) as error:last=str(error)
  time.sleep(.5)
 raise AssertionError('Android UI was not ready: '+last[-500:])

def find_visible(adb,serial,path,label=None,class_name=None):
 """Find a touch target inside the viewport, scrolling past fixed navigation."""
 result=subprocess.run([adb,'-s',serial,'shell','wm','size'],capture_output=True,text=True,timeout=5)
 width,height=map(int,re.findall(r'(\d+)x(\d+)',result.stdout)[-1])
 def bounds(node):return list(map(int,re.findall(r'\d+',node.get('bounds',''))))
 for _ in range(12):
  root=dump_ui(adb,serial,path)
  nodes=[n for n in root.iter('node') if (class_name and n.get('class')==class_name) or (label and any(label in n.get(key,'') for key in ['text','content-desc']))]
  nodes.sort(key=lambda n:(not any(n.get(key)==label for key in ['text','content-desc']),n.get('clickable')!='true'))
  modal=any('Dialog' in n.get('class','') for n in root.iter('node'))
  bottom=height*(.95 if modal else .97 if label in ['Tarifler','Dolabım','Özet'] else .81)
  if modal and any(n.get('text')=='PİŞİRME MODU' for n in root.iter('node')) and label not in ['Sonraki adım','Önceki adım','Afiyet olsun!']:bottom=height*.80
  for node in nodes:
   x1,y1,x2,y2=bounds(node)
   if x2>x1 and y2>y1 and 48<(y1+y2)/2<bottom:return node
  upward=not nodes or all((bounds(n)[1]+bounds(n)[3])/2>=height*.2 for n in nodes)
  start,end=(.73,.31) if upward else (.34,.76)
  subprocess.run([adb,'-s',serial,'shell','input','swipe',str(width//2),str(int(height*start)),str(width//2),str(int(height*end)),'350'],check=True,capture_output=True,timeout=5)
  time.sleep(.3)
 raise AssertionError('Visible Android target missing: '+str(label or class_name))
