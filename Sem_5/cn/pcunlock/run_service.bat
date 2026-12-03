@echo off
echo %date% %time% bat started as %USERNAME% >> C:\pcunlock\boot.log
cd /d C:\pcunlock
"C:\Program Files\Python314\python.exe" -u service.py --pipe >> C:\pcunlock\out.log 2>&1
echo %date% %time% python exited with code %errorlevel% >> C:\pcunlock\boot.log