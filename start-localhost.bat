@echo off
cd /d d:\govguide-sl
set PATH=C:\Program Files\nodejs;%PATH%
echo Starting GovGuide SL on http://localhost:3000 ...
start "" http://localhost:3000
npm.cmd run dev
