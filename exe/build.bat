@echo off
cd /d "%~dp0"
echo Mengompilasi FazzWallpaper.exe ...
"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe" ^
  /nologo /optimize+ /target:winexe /platform:x64 ^
  /out:"FazzWallpaper.exe" ^
  /r:System.dll ^
  /r:System.Core.dll ^
  /r:System.Drawing.dll ^
  /r:System.Windows.Forms.dll ^
  /r:System.Web.Extensions.dll ^
  /r:"Microsoft.Web.WebView2.Core.dll" ^
  /r:"Microsoft.Web.WebView2.WinForms.dll" ^
  "FazzWallpaper.cs"

if %ERRORLEVEL% EQU 0 (
  echo Berhasil! File siap dijalankan: exe\FazzWallpaper.exe
) else (
  echo Kompilasi gagal.
)
