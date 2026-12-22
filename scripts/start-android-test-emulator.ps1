param(
  [ValidateRange(5554,5682)][int]$Port=5560,
  [switch]$ShowWindow
)
$ErrorActionPreference='Stop'
if ($Port % 2) { throw 'Emulator console port must be even.' }
$sdkRoot=Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$imageRelative='system-images\android-37.0\google_apis_playstore\x86_64\'
if (!(Test-Path -LiteralPath (Join-Path $sdkRoot ($imageRelative+'system.img')))) { throw 'Install the API 37.0 Google Play x86_64 system image in Android Studio first.' }
$testAvdRoot=Join-Path $env:LOCALAPPDATA 'Temp\DolaptaAndroidSecurityAvd'
$name='Dolapta_Recovery_API37'
$testAvdDir=Join-Path $testAvdRoot "$name.avd"
New-Item -ItemType Directory -Path $testAvdDir -Force | Out-Null
# A separate small-screen AVD; existing device data is never copied or wiped.
# Explicit values also handle SDK config files that use spaces around '='.
$config=@"
AvdId=$name
avd.ini.displayname=Dolapta Android Test API 37
avd.ini.encoding=UTF-8
PlayStore.enabled=true
abi.type=x86_64
target=android-37.0
tag.id=google_apis_playstore
tag.display=Google Play
image.sysdir.1=$imageRelative
disk.dataPartition.size=4G
fastboot.forceColdBoot=yes
fastboot.forceFastBoot=no
hw.cpu.arch=x86_64
hw.cpu.ncore=4
hw.ramSize=4096
vm.heapSize=576
hw.gpu.enabled=yes
hw.gpu.mode=host
hw.lcd.width=720
hw.lcd.height=1280
hw.lcd.density=320
hw.keyboard=yes
hw.mainKeys=no
hw.sdCard=no
hw.camera.back=none
hw.camera.front=none
hw.audioInput=no
hw.audioOutput=no
hw.initialOrientation=portrait
skin.dynamic=yes
skin.name=720x1280
skin.path=720x1280
showDeviceFrame=no
runtime.network.latency=none
runtime.network.speed=full
"@
Set-Content -LiteralPath (Join-Path $testAvdDir 'config.ini') -Value $config -Encoding utf8
Set-Content -LiteralPath (Join-Path $testAvdRoot "$name.ini") -Value "avd.ini.encoding=UTF-8`npath=$testAvdDir`ntarget=android-37.0" -Encoding utf8
$originalAvdHome=$env:ANDROID_AVD_HOME
try {
 $env:ANDROID_AVD_HOME=$testAvdRoot
 $emulatorArgs=@('-avd',$name,'-no-snapshot','-no-audio','-no-metrics','-gpu','host','-feature','-Vulkan','-cores','4','-memory','4096','-port',"$Port",'-no-boot-anim','-timezone','Europe/Istanbul')
 if (!$ShowWindow) { $emulatorArgs+='-no-window' }
 $process=Start-Process -FilePath (Join-Path $sdkRoot 'emulator\emulator.exe') -ArgumentList $emulatorArgs -WorkingDirectory $testAvdRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $testAvdRoot 'test.stdout.log') -RedirectStandardError (Join-Path $testAvdRoot 'test.stderr.log')
 Write-Host "Started isolated emulator-$Port; launcher PID $($process.Id). Logs: $testAvdRoot"
} finally { $env:ANDROID_AVD_HOME=$originalAvdHome }
