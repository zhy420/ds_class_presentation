@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 DS·Atlas 数据结构课堂展示知识图谱平台...
node start.mjs
pause
