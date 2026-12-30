@echo off
setlocal
title Cai dat Lich su bat/tat may
set "DIR=C:\PowerLog"

echo [1/3] Tao thu muc %DIR% ...
if not exist "%DIR%" mkdir "%DIR%"

echo [2/3] Tao script %DIR%\lich-su.ps1 ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = Get-Content -LiteralPath '%~f0' -Raw; $i = $c.IndexOf('#PS1' + 'START'); Set-Content -LiteralPath '%DIR%\lich-su.ps1' -Value $c.Substring($i) -Encoding UTF8"

echo [3/3] Tao shortcut tren Desktop ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s = (New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop') + '\Lich su bat may.lnk'); $s.TargetPath = 'powershell.exe'; $s.Arguments = '-NoProfile -ExecutionPolicy Bypass -File C:\PowerLog\lich-su.ps1'; $s.IconLocation = 'shell32.dll,21'; $s.Save()"

echo.
echo XONG! Tu nay chi can bam dup vao "Lich su bat may" tren Desktop.
echo Dang mo lich su lan dau...
powershell -NoProfile -ExecutionPolicy Bypass -File "%DIR%\lich-su.ps1"
pause
goto :eof

#PS1START
$default = 7
$max     = 30
while ($true) {
  $in = Read-Host "Xem lich su bao nhieu ngay gan nhat? (1-$max, Enter = $default)"
  if ([string]::IsNullOrWhiteSpace($in)) { $days = $default; break }
  $n = 0
  if ([int]::TryParse($in.Trim(), [ref]$n) -and $n -ge 1 -and $n -le $max) { $days = $n; break }
  Write-Host "  Khong hop le! Hay nhap so nguyen tu 1 den $max." -ForegroundColor Red
}
$out  = "C:\PowerLog\LichSuBatTatMay.txt"
$from = (Get-Date).Date.AddDays(-($days - 1))
$map = @{
  'Microsoft-Windows-Kernel-General|12'      = 'BAT MAY'
  'Microsoft-Windows-Kernel-General|13'      = 'TAT MAY'
  'Microsoft-Windows-Power-Troubleshooter|1' = 'THUC DAY (tu che do ngu)'
  'Microsoft-Windows-Kernel-Power|42'        = 'Vao che do ngu'
  'Microsoft-Windows-Kernel-Power|41'        = 'Tat dot ngot (rut dien / giu nut nguon)'
  'Microsoft-Windows-Eventlog|104'           = '!!! CO NGUOI XOA LOG'
}
$lines = Get-WinEvent -FilterHashtable @{LogName='System'; Id=12,13,1,42,41,104; StartTime=$from} -ErrorAction SilentlyContinue |
  ForEach-Object {
    $k = "$($_.ProviderName)|$($_.Id)"
    if ($map.ContainsKey($k)) { '{0:yyyy-MM-dd  HH:mm:ss}   {1}' -f $_.TimeCreated, $map[$k] }
  } | Sort-Object
if (-not $lines) { $lines = '(Khong co su kien nao trong khoang thoi gian nay)' }
$header = "LICH SU BAT/TAT MAY - $days ngay ($('{0:dd/MM/yyyy}' -f $from) -> $('{0:dd/MM/yyyy}' -f (Get-Date)))", ('=' * 60)
@($header) + @($lines) | Set-Content $out -Encoding UTF8
notepad $out
