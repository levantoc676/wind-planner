<# : batch part - PowerShell skips this block, cmd runs it
@echo off
setlocal
title PC Snapshot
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
#  PC SNAPSHOT - ghi lai cau hinh may truoc / sau khi mang ra quan
#  Moi lan chay tao 1 thu muc PC-Snapshot\<ngay-gio>\ canh file .bat.
#  Tu lan chay thu 2 tro di: tu dong so sanh voi lan chup DAU TIEN.
# =====================================================================

$ErrorActionPreference = 'Stop'
$ProgressPreference    = 'SilentlyContinue'
$errors = New-Object System.Collections.Generic.List[string]

function T($s)      { if ($null -eq $s) { '' } else { ('' + $s).Trim() } }
function D($d, $f)  { if ($d) { ([datetime]$d).ToString($f) } else { '' } }
function GB($b)     { if ($b) { [math]::Round([double]$b / 1GB, 1) } else { 0 } }
function Step([string]$name, [scriptblock]$sb) {
    Write-Host ('  - ' + $name + ' ...') -NoNewline
    try   { $r = & $sb; Write-Host ' OK' -ForegroundColor Green; return $r }
    catch { Write-Host (' LOI: ' + $_.Exception.Message) -ForegroundColor Yellow
            $errors.Add($name + ': ' + $_.Exception.Message); return $null }
}

$stamp = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
$base  = Join-Path $env:SNAP_DIR 'PC-Snapshot'
$out   = Join-Path $base $stamp
New-Item -ItemType Directory -Path $out -Force | Out-Null
$selfDrive = ''
try { $selfDrive = Split-Path -Qualifier $env:SNAP_DIR } catch { }

Write-Host ''
Write-Host '================ PC SNAPSHOT ================' -ForegroundColor Cyan
Write-Host ('Luu vao: ' + $out)
Write-Host 'Meo: dong app nang, de may nghi 1-2 phut truoc khi chay de do nhiet do / quat luc nghi.'
Write-Host ''

# ---------- Windows ----------
$windows = Step 'Windows (phien ban, kich hoat, ngay cai)' {
    $os  = Get-CimInstance Win32_OperatingSystem
    $cv  = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'
    $lic = Get-CimInstance SoftwareLicensingProduct -Filter "ApplicationID='55c92734-d682-4d71-983e-d6ec3f16059f' AND PartialProductKey IS NOT NULL" | Select-Object -First 1
    $map = @{ 0='Unlicensed'; 1='Licensed (da kich hoat)'; 2='OOB Grace'; 3='OOT Grace'; 4='Non-Genuine Grace'; 5='Notification (chua kich hoat)'; 6='Extended Grace' }
    $act = 'Unknown'; if ($lic) { $act = $map[[int]$lic.LicenseStatus] }
    $ver = T $cv.DisplayVersion; if (-not $ver) { $ver = T $cv.ReleaseId }
    [pscustomobject]@{
        ComputerName      = $env:COMPUTERNAME
        Edition           = T $os.Caption
        Version           = $ver
        Build             = ('' + $os.BuildNumber + '.' + $cv.UBR)
        Architecture      = T $os.OSArchitecture
        InstallDate       = D $os.InstallDate 'yyyy-MM-dd HH:mm:ss'
        Activation        = $act
        LicenseChannel    = T ($lic.ProductKeyChannel)
        PartialProductKey = T ($lic.PartialProductKey)
    }
}

# ---------- Mainboard & BIOS ----------
$board = Step 'Mainboard va BIOS' {
    $bb = Get-CimInstance Win32_BaseBoard | Select-Object -First 1
    $bi = Get-CimInstance Win32_BIOS | Select-Object -First 1
    $cs = Get-CimInstance Win32_ComputerSystemProduct | Select-Object -First 1
    [pscustomobject]@{
        Manufacturer = T $bb.Manufacturer
        Product      = T $bb.Product
        BoardVersion = T $bb.Version
        SerialNumber = T $bb.SerialNumber
        BIOSVendor   = T $bi.Manufacturer
        BIOSVersion  = T $bi.SMBIOSBIOSVersion
        BIOSDate     = D $bi.ReleaseDate 'yyyy-MM-dd'
        BIOSSerial   = T $bi.SerialNumber
        SystemUUID   = T $cs.UUID
    }
}

# ---------- CPU ----------
$cpu = Step 'CPU' {
    Get-CimInstance Win32_Processor | ForEach-Object {
        [pscustomobject]@{
            Name        = T $_.Name
            Cores       = $_.NumberOfCores
            Threads     = $_.NumberOfLogicalProcessors
            Socket      = T $_.SocketDesignation
            MaxClockMHz = $_.MaxClockSpeed
            ProcessorId = T $_.ProcessorId
        }
    }
}

# ---------- RAM ----------
$ram = Step 'RAM (tung thanh)' {
    Get-CimInstance Win32_PhysicalMemory | ForEach-Object {
        $slot = T $_.DeviceLocator; $bank = T $_.BankLabel
        [pscustomobject]@{
            Id            = ($bank + ' / ' + $slot)
            Slot          = $slot
            Bank          = $bank
            Manufacturer  = T $_.Manufacturer
            PartNumber    = T $_.PartNumber
            SerialNumber  = T $_.SerialNumber
            CapacityGB    = GB $_.Capacity
            SpeedMHz      = $_.Speed
            ConfiguredMHz = $_.ConfiguredClockSpeed
        }
    }
}

# ---------- GPU (NVIDIA) ----------
$smiPath = $null
$cmd = Get-Command nvidia-smi.exe -ErrorAction SilentlyContinue
if ($cmd) { $smiPath = $cmd.Source }
else {
    foreach ($p in @("$env:SystemRoot\System32\nvidia-smi.exe", "$env:ProgramFiles\NVIDIA Corporation\NVSMI\nvidia-smi.exe")) {
        if (Test-Path $p) { $smiPath = $p; break }
    }
}
$gpu = Step 'Card NVIDIA (nvidia-smi)' {
    if (-not $smiPath) { throw 'Khong tim thay nvidia-smi.exe (chua cai driver NVIDIA?)' }
    $fields = 'index,name,serial,uuid,vbios_version,driver_version,pci.bus_id,pci.sub_device_id,memory.total,temperature.gpu,fan.speed,power.draw,pstate,clocks.gr'
    $names  = 'Index','Name','Serial','UUID','VBIOS','Driver','PciBusId','PciSubDeviceId','MemoryTotalMiB','TemperatureC','FanPercent','PowerW','PState','GraphicsClockMHz'
    $lines  = & $smiPath "--query-gpu=$fields" '--format=csv,noheader,nounits'
    & $smiPath -q | Out-File -FilePath (Join-Path $out 'nvidia-smi-full.txt') -Encoding utf8
    foreach ($line in @($lines)) {
        if (-not (T $line)) { continue }
        $v = $line -split ',\s*'
        $o = [ordered]@{}
        for ($i = 0; $i -lt $names.Count; $i++) { $o[$names[$i]] = T $v[$i] }
        [pscustomobject]$o
    }
}
$video = Step 'Card man hinh (theo Windows)' {
    Get-CimInstance Win32_VideoController | ForEach-Object {
        [pscustomobject]@{ Name = T $_.Name; DriverVersion = T $_.DriverVersion; PNPDeviceID = T $_.PNPDeviceID }
    }
}

# ---------- O cung ----------
$disks = Step 'O cung (suc khoe, nhiet do, hao mon, gio chay)' {
    Get-PhysicalDisk | Where-Object { "$($_.BusType)" -ne 'USB' } | Sort-Object { [int]$_.DeviceId } | ForEach-Object {
        $r = $_ | Get-StorageReliabilityCounter -ErrorAction SilentlyContinue
        $model = T $_.FriendlyName; $sn = T $_.SerialNumber
        [pscustomobject]@{
            Id                = ($model + ' | ' + $sn)
            DiskNumber        = $_.DeviceId
            Model             = $model
            SerialNumber      = $sn
            MediaType         = "$($_.MediaType)"
            BusType           = "$($_.BusType)"
            SizeGB            = GB $_.Size
            Firmware          = T $_.FirmwareVersion
            Health            = "$($_.HealthStatus)"
            OperationalStatus = (@($_.OperationalStatus) -join ',')
            TemperatureC      = $r.Temperature
            TemperatureMaxC   = $r.TemperatureMax
            WearPercent       = $r.Wear
            PowerOnHours      = $r.PowerOnHours
            ReadErrorsTotal   = $r.ReadErrorsTotal
            WriteErrorsTotal  = $r.WriteErrorsTotal
            StartStopCycles   = $r.StartStopCycleCount
        }
    }
}
$volumes = Step 'Phan vung (dung luong trong)' {
    Get-Volume | Where-Object { $_.DriveLetter -and ("$($_.DriveLetter):" -ne $selfDrive -or $selfDrive -eq $env:SystemDrive) } |
        Sort-Object DriveLetter | ForEach-Object {
            $pct = 0; if ($_.Size) { $pct = [math]::Round(100 * $_.SizeRemaining / $_.Size, 1) }
            [pscustomobject]@{
                Drive       = "$($_.DriveLetter):"
                Label       = T $_.FileSystemLabel
                FileSystem  = T $_.FileSystem
                SizeGB      = GB $_.Size
                FreeGB      = GB $_.SizeRemaining
                FreePercent = $pct
                Health      = "$($_.HealthStatus)"
            }
        }
}

# ---------- Card mang ----------
$nics = Step 'Card mang (dia chi MAC)' {
    Get-NetAdapter -Physical | Sort-Object Name | ForEach-Object {
        [pscustomobject]@{ Name = T $_.Name; Description = T $_.InterfaceDescription; MAC = T $_.MacAddress; Status = "$($_.Status)"; LinkSpeed = T $_.LinkSpeed }
    }
}

# ---------- Ung dung & khoi dong ----------
$apps = Step 'Ung dung da cai' {
    $keys = @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
              'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
              'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*')
    Get-ItemProperty -Path $keys -ErrorAction SilentlyContinue |
        Where-Object { $_.DisplayName -and $_.SystemComponent -ne 1 -and -not $_.ParentKeyName } |
        ForEach-Object {
            $scope = 'Machine'; if ($_.PSPath -like '*HKEY_CURRENT_USER*') { $scope = 'User' }
            [pscustomobject]@{ Name = T $_.DisplayName; Version = T $_.DisplayVersion; Publisher = T $_.Publisher; InstallDate = T $_.InstallDate; Scope = $scope }
        } | Sort-Object Name, Version -Unique
}
$startup = Step 'Chuong trinh khoi dong cung Windows' {
    $list = @(Get-CimInstance Win32_StartupCommand | ForEach-Object {
        [pscustomobject]@{ Name = T $_.Name; Command = T $_.Command; Location = T $_.Location; User = T $_.User }
    })
    $tasks = @(Get-ScheduledTask -ErrorAction SilentlyContinue | Where-Object {
        $_.State -ne 'Disabled' -and $_.TaskPath -notlike '\Microsoft\*' -and
        @($_.Triggers | Where-Object { $_.CimClass.CimClassName -in @('MSFT_TaskLogonTrigger', 'MSFT_TaskBootTrigger') }).Count -gt 0
    } | ForEach-Object {
        $actions = @($_.Actions | ForEach-Object { (T $_.Execute) + ' ' + (T $_.Arguments) }) -join ' ; '
        [pscustomobject]@{ Name = T $_.TaskName; Command = T $actions; Location = 'Task Scheduler ' + $_.TaskPath; User = T $_.Principal.UserId }
    })
    $list + $tasks
}

# ---------- Ghi file ----------
Write-Host ''
@($apps | Where-Object { $_ })    | Export-Csv -Path (Join-Path $out 'installed-apps.csv')   -NoTypeInformation -Encoding UTF8
@($startup | Where-Object { $_ }) | Export-Csv -Path (Join-Path $out 'startup-programs.csv') -NoTypeInformation -Encoding UTF8

$snap = [pscustomobject]@{
    TakenAt          = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
    Windows          = $windows
    Board            = $board
    CPU              = @($cpu     | Where-Object { $_ })
    RAM              = @($ram     | Where-Object { $_ })
    GPU              = @($gpu     | Where-Object { $_ })
    VideoControllers = @($video   | Where-Object { $_ })
    Disks            = @($disks   | Where-Object { $_ })
    Volumes          = @($volumes | Where-Object { $_ })
    Network          = @($nics    | Where-Object { $_ })
    Apps             = @($apps    | Where-Object { $_ })
    Startup          = @($startup | Where-Object { $_ })
    Errors           = @($errors)
}
$snap | ConvertTo-Json -Depth 6 | Out-File -FilePath (Join-Path $out 'snapshot.json') -Encoding utf8

$sb = New-Object System.Text.StringBuilder
function Sec($title, $obj, [switch]$Table) {
    [void]$sb.AppendLine(''); [void]$sb.AppendLine('==== ' + $title + ' ====')
    $items = @($obj | Where-Object { $_ })
    if ($items.Count -eq 0) { [void]$sb.AppendLine('(khong co du lieu)'); return }
    if ($Table) { $txt = $items | Format-Table -AutoSize | Out-String -Width 400 }
    else        { $txt = $items | Format-List | Out-String -Width 400 }
    [void]$sb.AppendLine($txt.Trim())
}
[void]$sb.AppendLine('PC SNAPSHOT - ' + $snap.TakenAt + ' - ' + $env:COMPUTERNAME)
Sec 'WINDOWS' $windows
Sec 'MAINBOARD & BIOS' $board
Sec 'CPU' $cpu
Sec 'RAM' $ram -Table
Sec 'GPU NVIDIA (chi tiet day du: nvidia-smi-full.txt)' $gpu
Sec 'CARD MAN HINH (Windows)' $video -Table
Sec 'O CUNG' $disks
Sec 'PHAN VUNG' $volumes -Table
Sec 'CARD MANG' $nics -Table
Sec 'KHOI DONG CUNG WINDOWS (startup-programs.csv)' $startup -Table
[void]$sb.AppendLine(''); [void]$sb.AppendLine('==== UNG DUNG DA CAI ====')
[void]$sb.AppendLine(('' + @($apps | Where-Object { $_ }).Count + ' ung dung - xem installed-apps.csv'))
if ($errors.Count) { [void]$sb.AppendLine(''); [void]$sb.AppendLine('==== LOI KHI THU THAP ===='); $errors | ForEach-Object { [void]$sb.AppendLine($_) } }
$sb.ToString() | Out-File -FilePath (Join-Path $out 'report.txt') -Encoding utf8

foreach ($g in @($gpu | Where-Object { $_ })) {
    Write-Host ('GPU ' + $g.Name + ': nhiet do ' + $g.TemperatureC + ' C, quat ' + $g.FanPercent + ' %, VBIOS ' + $g.VBIOS) -ForegroundColor Cyan
}

# ---------- So sanh voi lan chup dau tien ----------
$prev = @(Get-ChildItem -Path $base -Directory | Where-Object {
    $_.Name -ne $stamp -and (Test-Path (Join-Path $_.FullName 'snapshot.json')) } | Sort-Object Name)

if ($prev.Count -eq 0) {
    Write-Host ''
    Write-Host 'Day la lan chup DAU TIEN -> dung lam moc goc.' -ForegroundColor Green
    Write-Host 'Khi nhan may ve (hoac ngay tai quan), chay lai file nay de so sanh.'
}
else {
    $baseDir = $prev[0]
    $A = Get-Content -Path (Join-Path $baseDir.FullName 'snapshot.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    $B = Get-Content -Path (Join-Path $out 'snapshot.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    $changes = New-Object System.Collections.Generic.List[string]
    $notes   = New-Object System.Collections.Generic.List[string]

    function Diff-Obj($label, $x, $y, [string[]]$fields, $target) {
        foreach ($f in $fields) {
            $vx = T ($x.$f); $vy = T ($y.$f)
            if ($vx -ne $vy) { $target.Add(('[{0}] {1}: {2}  ->  {3}' -f $label, $f, $vx, $vy)) }
        }
    }
    function Diff-List($label, $xs, $ys, $key, [string[]]$fields, [string[]]$infoFields) {
        $mx = [ordered]@{}; foreach ($i in @($xs)) { if ($i) { $mx[[string](T ($i.$key))] = $i } }
        $my = [ordered]@{}; foreach ($i in @($ys)) { if ($i) { $my[[string](T ($i.$key))] = $i } }
        foreach ($k in @($mx.Keys)) {
            if (-not $my.Contains($k)) { $changes.Add(('[{0}] MAT / BI THAY: {1}' -f $label, $k)) }
            else {
                Diff-Obj ($label + ' ' + $k) $mx[$k] $my[$k] $fields $changes
                if ($infoFields) { Diff-Obj ($label + ' ' + $k) $mx[$k] $my[$k] $infoFields $notes }
            }
        }
        foreach ($k in @($my.Keys)) { if (-not $mx.Contains($k)) { $changes.Add(('[{0}] MOI XUAT HIEN: {1}' -f $label, $k)) } }
    }

    Diff-Obj  'Windows' $A.Windows $B.Windows @('ComputerName','Edition','InstallDate','Activation','LicenseChannel','PartialProductKey') $changes
    Diff-Obj  'Windows' $A.Windows $B.Windows @('Version','Build') $notes
    Diff-Obj  'Mainboard/BIOS' $A.Board $B.Board @('Manufacturer','Product','BoardVersion','SerialNumber','BIOSVendor','BIOSVersion','BIOSDate','BIOSSerial','SystemUUID') $changes
    Diff-List 'CPU'       $A.CPU     $B.CPU     'Name' @('Cores','Threads','Socket','ProcessorId') @()
    Diff-List 'RAM'       $A.RAM     $B.RAM     'Id'   @('Manufacturer','PartNumber','SerialNumber','CapacityGB','SpeedMHz','ConfiguredMHz') @()
    Diff-List 'GPU'       $A.GPU     $B.GPU     'UUID' @('Name','Serial','VBIOS','PciSubDeviceId','MemoryTotalMiB') @('Driver','TemperatureC','FanPercent','PowerW')
    Diff-List 'Card man hinh' $A.VideoControllers $B.VideoControllers 'PNPDeviceID' @('Name') @('DriverVersion')
    Diff-List 'O cung'    $A.Disks   $B.Disks   'Id'   @('SizeGB','Firmware','MediaType','Health','OperationalStatus') @('TemperatureC','WearPercent','PowerOnHours','ReadErrorsTotal','WriteErrorsTotal','StartStopCycles')
    Diff-List 'Phan vung' $A.Volumes $B.Volumes 'Drive' @('SizeGB','FileSystem','Label') @('FreeGB')
    Diff-List 'Card mang' $A.Network $B.Network 'MAC'  @('Description') @()
    Diff-List 'Ung dung'  $A.Apps    $B.Apps    'Name' @() @('Version')
    Diff-List 'Khoi dong' $A.Startup $B.Startup 'Name' @('Command','Location') @()

    $rep = New-Object System.Collections.Generic.List[string]
    $rep.Add('SO SANH: ' + $baseDir.Name + ' (moc goc)  ->  ' + $stamp)
    $rep.Add('')
    $rep.Add('== THAY DOI CAN CHU Y (' + $changes.Count + ') ==')
    if ($changes.Count) { $changes | ForEach-Object { $rep.Add($_) } } else { $rep.Add('Khong co thay doi ve linh kien / serial / Windows / ung dung.') }
    $rep.Add('')
    $rep.Add('== THONG SO THAY DOI BINH THUONG (nhiet do, quat, gio chay, dung luong, ban cap nhat) ==')
    if ($notes.Count) { $notes | ForEach-Object { $rep.Add($_) } } else { $rep.Add('(khong co)') }
    $rep | Out-File -FilePath (Join-Path $out 'changes.txt') -Encoding utf8

    Write-Host ''
    Write-Host ('================ SO SANH VOI ' + $baseDir.Name + ' ================') -ForegroundColor Cyan
    if ($changes.Count) {
        Write-Host ('CO ' + $changes.Count + ' THAY DOI CAN KIEM TRA:') -ForegroundColor Red
        $changes | ForEach-Object { Write-Host ('  ' + $_) -ForegroundColor Red }
    } else {
        Write-Host 'KHONG co thay doi ve linh kien / serial / Windows / ung dung.' -ForegroundColor Green
    }
    if ($notes.Count) {
        Write-Host ''
        Write-Host 'Thong so thay doi binh thuong (tham khao):' -ForegroundColor DarkYellow
        $notes | ForEach-Object { Write-Host ('  ' + $_) -ForegroundColor DarkYellow }
    }
}

Write-Host ''
Write-Host ('Xong. Ket qua: ' + $out) -ForegroundColor Cyan
try { Invoke-Item $out } catch { }
