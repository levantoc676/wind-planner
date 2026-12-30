<# : batch part - PowerShell skips this block, cmd runs it
@echo off
setlocal
title App Audit
fltmc >nul 2>&1 || goto :elevate
set "SNAP_SELF=%~f0"
set "SNAP_DIR=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "iex ([IO.File]::ReadAllText($env:SNAP_SELF))"
echo.
pause
exit /b

:elevate
echo Can quyen Administrator - dang mo lai script...
powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
exit /b
#>

# =====================================================================
#  APP AUDIT - liet ke phan mem da cai + lan chay gan nhat (uoc tinh)
#  de quyet dinh giu / xoa. Ket qua: App-Audit_<ngay-gio>\apps.csv
#  "Lan chay gan nhat" lay tu Windows Prefetch (chi luu ~1024 chuong
#  trinh gan day) -> chi la uoc tinh, kiem tra lai truoc khi xoa.
# =====================================================================

$ErrorActionPreference = 'Continue'
$ProgressPreference    = 'SilentlyContinue'
function T($s) { if ($null -eq $s) { '' } else { ('' + $s).Trim() } }

$out = Join-Path $env:SNAP_DIR ('App-Audit_' + (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'))
New-Item -ItemType Directory -Path $out -Force | Out-Null
$now = Get-Date

Write-Host ''
Write-Host '================ APP AUDIT ================' -ForegroundColor Cyan
Write-Host '  - Doc lich su chay chuong trinh (Prefetch) ...'
$pf = @{}
Get-ChildItem -Path "$env:SystemRoot\Prefetch" -Filter *.pf -ErrorAction SilentlyContinue | ForEach-Object {
    $exe = ($_.Name -replace '-[0-9A-Fa-f]{8}\.pf$', '').ToUpper()
    if (-not $pf.ContainsKey($exe) -or $pf[$exe] -lt $_.LastWriteTime) { $pf[$exe] = $_.LastWriteTime }
}
if ($pf.Count -eq 0) { Write-Host '    Khong doc duoc Prefetch (bi tat?) -> cot LastRun se trong.' -ForegroundColor Yellow }

Write-Host '  - Doc danh sach khoi dong cung Windows ...'
$startupText = (@(Get-CimInstance Win32_StartupCommand -ErrorAction SilentlyContinue | ForEach-Object { (T $_.Command) + ' ' + (T $_.Name) }) -join "`n").ToLower()

Write-Host '  - Doc danh sach phan mem da cai ...'
$keys = @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
          'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
          'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*')
$skipExe   = 'UNIN|UPDAT|CRASH|HELPER|SETUP|INSTALL|REPORT|ELEVAT|SERVICE'
$sysPub    = 'Microsoft|Intel|NVIDIA|Realtek|AMD|Advanced Micro|Qualcomm|MediaTek|Synaptics|ELAN|Dolby|Waves'
$sysName   = 'Redistributable|Runtime|Driver|WebView|\.NET|Chipset|Audio|Graphics|Management Engine|Visual C\+\+|Windows SDK|Bluetooth|Wi-?Fi|Wireless|Touchpad|Hotkey|Control Panel|Update Health|PhysX|Edge'

$apps = Get-ItemProperty -Path $keys -ErrorAction SilentlyContinue |
    Where-Object { $_.DisplayName -and $_.SystemComponent -ne 1 -and -not $_.ParentKeyName } |
    ForEach-Object {
        $name = T $_.DisplayName; $pub = T $_.Publisher
        $loc  = (T $_.InstallLocation).Trim('"')
        if (-not $loc -and $_.DisplayIcon) {
            $icon = ((T $_.DisplayIcon) -replace ',\s*-?\d+$', '').Trim('"')
            if ($icon -match '\.exe$') { $loc = Split-Path -Path $icon -Parent }
        }
        $last = $null; $exes = @()
        if ($loc -and (Test-Path -LiteralPath $loc)) {
            $exes = @(Get-ChildItem -LiteralPath $loc -Filter *.exe -Recurse -Depth 2 -ErrorAction SilentlyContinue |
                      Select-Object -First 300 | ForEach-Object { $_.Name.ToUpper() } | Where-Object { $_ -notmatch $skipExe })
            foreach ($e in $exes) { if ($pf.ContainsKey($e) -and ($null -eq $last -or $pf[$e] -gt $last)) { $last = $pf[$e] } }
        }
        $inStartup = $false
        foreach ($e in $exes) { if ($startupText.Contains($e.ToLower())) { $inStartup = $true; break } }

        $sizeMB = ''; if ($_.EstimatedSize) { $sizeMB = [math]::Round([double]$_.EstimatedSize / 1024, 0) }
        $inst = T $_.InstallDate
        if ($inst -match '^\d{8}$') { $inst = $inst.Substring(0,4) + '-' + $inst.Substring(4,2) + '-' + $inst.Substring(6,2) }
        $days = ''; if ($last) { $days = [int]($now - $last).TotalDays }

        if (($pub -match $sysPub) -and ($name -match $sysName)) { $cat = '1. He thong / driver - GIU' }
        elseif ($null -ne $last -and $days -le 30)              { $cat = '2. Dang dung (<= 30 ngay)' }
        elseif ($null -ne $last -and $days -le 90)              { $cat = '3. It dung (31-90 ngay)' }
        elseif ($null -ne $last)                                { $cat = '4. CAN NHAC XOA (> 90 ngay)' }
        else                                                    { $cat = '5. Khong thay chay gan day - kiem tra' }

        [pscustomobject]@{
            Category     = $cat
            Name         = $name
            Publisher    = $pub
            Version      = T $_.DisplayVersion
            SizeMB       = $sizeMB
            InstallDate  = $inst
            LastRun      = $(if ($last) { $last.ToString('yyyy-MM-dd HH:mm') } else { '' })
            DaysSinceRun = $days
            InStartup    = $(if ($inStartup) { 'YES' } else { '' })
            Location     = $loc
            Uninstall    = T $_.UninstallString
        }
    } | Sort-Object Name, Version -Unique | Sort-Object Category, @{ Expression = { if ($_.SizeMB -ne '') { [double]$_.SizeMB } else { 0 } }; Descending = $true }

$csv = Join-Path $out 'apps.csv'
$apps | Export-Csv -Path $csv -NoTypeInformation -Encoding UTF8

Write-Host '  - Doc ung dung Microsoft Store ...'
Get-AppxPackage -ErrorAction SilentlyContinue | Where-Object { -not $_.IsFramework -and $_.SignatureKind -eq 'Store' } |
    Sort-Object Name | Select-Object Name, Publisher, Version, InstallLocation |
    Export-Csv -Path (Join-Path $out 'store-apps.csv') -NoTypeInformation -Encoding UTF8

Write-Host ''
Write-Host ('Tong: ' + @($apps).Count + ' phan mem') -ForegroundColor Cyan
$apps | Group-Object Category | Sort-Object Name | ForEach-Object { Write-Host ('  ' + $_.Name + ': ' + $_.Count) }

$cand = @($apps | Where-Object { $_.Category -like '4.*' } | Select-Object -First 15)
if ($cand.Count) {
    Write-Host ''
    Write-Host 'Lau roi khong dung (> 90 ngay), lon nhat truoc:' -ForegroundColor Yellow
    $cand | ForEach-Object { Write-Host ('  - ' + $_.Name + '  (' + $_.SizeMB + ' MB, ' + $_.DaysSinceRun + ' ngay)') }
}
$st = @($apps | Where-Object { $_.InStartup -eq 'YES' })
if ($st.Count) {
    Write-Host ''
    Write-Host 'Dang khoi dong cung Windows:' -ForegroundColor Yellow
    $st | ForEach-Object { Write-Host ('  - ' + $_.Name + '  [' + $_.Category + ']') }
}

Write-Host ''
Write-Host ('Xong. Mo bang Excel: ' + $csv) -ForegroundColor Cyan
Write-Host 'Loc cot Category, danh dau cot moi Keep / Delete roi go bang Settings > Apps.'
try { Invoke-Item $out } catch { }
