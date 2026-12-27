@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
where py >nul 2>&1
if errorlevel 1 goto usepython
py -3 -X utf8 server.py
goto done
:usepython
python -X utf8 server.py
:done
if errorlevel 1 pause
