import json
import sys
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path

apk = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("demo/android/final/dolapta-ne-var-son-demo.apk")
aapt = Path.home() / "AppData/Local/Android/Sdk/build-tools/36.0.0/aapt.exe"
with tempfile.TemporaryDirectory(prefix="dolapta-apk-review-") as directory:
    copied = Path(directory) / "demo.apk"
    shutil.copy2(apk, copied)
    manifest = subprocess.run([str(aapt), "dump", "xmltree", str(copied), "AndroidManifest.xml"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=30, check=True).stdout
    assert 'android.permission.INTERNET' not in manifest
    assert not any('android:debuggable' in line and '0xffffffff' in line for line in manifest.splitlines())
    assert any('android:allowBackup' in line and '0x0' in line for line in manifest.splitlines())
    assert any('android:usesCleartextTraffic' in line and '0x0' in line for line in manifest.splitlines())
    with zipfile.ZipFile(copied) as archive:
        config = json.loads(archive.read('assets/capacitor.config.json'))
        assert config['android']['webContentsDebuggingEnabled'] is False
        assert not config.get('server', {}).get('url')
        names = archive.namelist()
        assert not any('/.env' in name or '/.git/' in name for name in names)
        scripts = [name for name in names if name.startswith('assets/public/assets/') and name.endswith('.js')]
        assert scripts
        assert not any(b'SECURITY_CANARY_NOT_A_SECRET' in archive.read(name) for name in scripts)
print('PASS APK: non-debuggable, WebView debugging disabled, no INTERNET, backup/HTTP disabled, no dev-server URL or env/git files')
