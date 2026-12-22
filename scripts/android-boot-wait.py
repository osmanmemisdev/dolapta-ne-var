import json, subprocess, time
from pathlib import Path
adb=str(Path.home()/'AppData/Local/Android/Sdk/platform-tools/adb.exe')
for attempt in range(36):
 try:
  r=subprocess.run([adb,'-s','emulator-5560','shell','getprop','sys.boot_completed'],capture_output=True,text=True,timeout=5)
  if r.stdout.strip()=='1':
   print('BOOT COMPLETE',flush=True);break
  print('Boot pending',attempt+1,repr(r.stdout.strip()),flush=True)
 except subprocess.TimeoutExpired: print('ADB boot query timed out',attempt+1,flush=True)
 time.sleep(3)
else: raise SystemExit('Emulator did not complete boot within bounded wait')
