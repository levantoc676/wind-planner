<# : batch part - PowerShell skips this block, cmd runs it
@echo off
setlocal
title Tai va tach SFX
set "SFX_SELF=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "iex ([IO.File]::ReadAllText($env:SFX_SELF))"
exit /b
#>

# =====================================================================
#  TAI VA TACH SFX - dan link reel/video -> MP3 -> cat rieng tung tieng
#  Can: yt-dlp va FFmpeg (deu mien phi). Khong can quyen Administrator.
#  Ket qua: Downloads\SFX\<ten>\  gom goc.mp3, sfx-01.mp3..., nghe-thu.html
# =====================================================================
$ErrorActionPreference = 'Stop'
$inv = [Globalization.CultureInfo]::InvariantCulture
$OUT = $env:SFX_OUT
if (-not $OUT) { $OUT = Join-Path (Join-Path $HOME 'Downloads') 'SFX' }

function Co($ten) { [bool](Get-Command $ten -ErrorAction SilentlyContinue) }
function So($n) { ([double]$n).ToString('0.###', $inv) }

# Chay chuong trinh ngoai, tra ve toan bo chu in ra (ke ca stderr)
function Chay($exe, $thamSo) {
    $cu = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
    try { $r = & $exe @thamSo 2>&1 | ForEach-Object { "$_" } } finally { $ErrorActionPreference = $cu }
    return ($r -join "`n")
}

function DoDai($file) {
    $r = Chay 'ffmpeg' @('-hide_banner', '-nostdin', '-i', $file, '-f', 'null', '-')
    $m = [regex]::Matches($r, 'time=(\d+):(\d+):([\d.]+)')
    if ($m.Count -eq 0) { throw "Khong doc duoc file am thanh: $file" }
    $g = $m[$m.Count - 1].Groups
    return [double]::Parse($g[1].Value, $inv) * 3600 + [double]::Parse($g[2].Value, $inv) * 60 + [double]::Parse($g[3].Value, $inv)
}

# Tim cac doan co tieng: nguoc lai voi cac khoang im lang ma FFmpeg bao
function TimDoan($file, $nguong, $lang, $dai) {
    $r = Chay 'ffmpeg' @('-hide_banner', '-nostdin', '-i', $file, '-af', "silencedetect=noise=${nguong}dB:d=$(So $lang)", '-f', 'null', '-')
    $im = @(); $bd = $null
    foreach ($m in [regex]::Matches($r, 'silence_(start|end): (-?[\d.]+)')) {
        $t = [Math]::Max([double]0, [double]::Parse($m.Groups[2].Value, $inv))
        if ($m.Groups[1].Value -eq 'start') { $bd = $t }
        elseif ($null -ne $bd) { $im += , @($bd, $t); $bd = $null }
    }
    if ($null -ne $bd) { $im += , @($bd, $dai) }
    $ds = @(); $tu = 0.0
    foreach ($k in $im) { if ($k[0] - $tu -ge 0.05) { $ds += , @($tu, $k[0]) }; $tu = $k[1] }
    if ($dai - $tu -ge 0.05) { $ds += , @($tu, $dai) }
    return , $ds
}

# Thu nhieu muc nguong, lay muc ra nhieu tieng ngan nhat
function TuDong($file, $dai) {
    $tot = @(); $diem = -1; $chon = -40
    foreach ($n in -40, -45, -35, -50, -30, -25) {
        $ds = TimDoan $file $n 0.2 $dai
        $d = @($ds | Where-Object { ($_[1] - $_[0]) -le 6 }).Count
        if ($d -gt $diem) { $diem = $d; $tot = $ds; $chon = $n }
    }
    Write-Host "Muc im lang hop nhat: $chon dB"
    return , $tot
}

function DocGio($s) {
    $p = $s.Trim() -split ':'
    $t = 0.0
    foreach ($x in $p) { $t = $t * 60 + [double]::Parse($x.Trim().Replace(',', '.'), $inv) }
    return $t
}

function Cat($file, $ds, $thuMuc, $dai) {
    Get-ChildItem -LiteralPath $thuMuc -Filter 'sfx-*.mp3' | Remove-Item
    $i = 0; $dong = @(); $csv = @('ten,bat_dau,dai_giay')
    foreach ($k in $ds) {
        $i++
        $a = [Math]::Max([double]0, [double]($k[0] - 0.02)); $b = [Math]::Min([double]$dai, [double]($k[1] + 0.05)); $d = $b - $a
        $ten = 'sfx-{0:00}.mp3' -f $i
        $ra = [Math]::Max([double]0, [double]($d - 0.02))
        $loc = "atrim=start=$(So $a):end=$(So $b),asetpts=PTS-STARTPTS,afade=t=in:d=0.005,afade=t=out:st=$(So $ra):d=0.02"
        $log = Chay 'ffmpeg' @('-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-i', $file, '-af', $loc, '-b:a', '320k', (Join-Path $thuMuc $ten))
        if (-not (Test-Path -LiteralPath (Join-Path $thuMuc $ten))) { Write-Host "Loi khi cat $ten : $log" -ForegroundColor Red; continue }
        $csv += "$ten,$(So $a),$(So $d)"
        $dong += "<tr><td>$ten</td><td>$(So $a) s</td><td>$(So $d) s</td><td><audio controls preload=none src=`"$ten`"></audio></td></tr>"
        Write-Host ("  {0}   tu giay {1}   dai {2} giay" -f $ten, (So $a), (So $d))
    }
    $csv | Set-Content -LiteralPath (Join-Path $thuMuc 'danh-sach.csv') -Encoding ASCII
    $h = '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Nghe thu SFX</title><style>body{font:16px system-ui;max-width:760px;margin:24px auto;padding:0 16px}td{padding:6px 12px 6px 0;border-top:1px solid #ddd}audio{height:34px}</style><h1>Nghe th&#7917; SFX</h1><p>File g&#7889;c: <audio controls src="goc.mp3"></audio></p><table>' + ($dong -join '') + '</table>'
    $h | Set-Content -LiteralPath (Join-Path $thuMuc 'nghe-thu.html') -Encoding ASCII
    return
}

function Tach($thuMuc) {
    $file = Join-Path $thuMuc 'goc.mp3'
    $dai = DoDai $file
    Write-Host ("`nFile dai {0} giay. Dang tim tung tieng..." -f (So $dai))
    $ds = TuDong $file $dai
    while ($true) {
        $n = @($ds).Count
        Write-Host "Tim thay $n doan:"
        if ($n -gt 0) { Cat $file $ds $thuMuc $dai }
        if ($n -le 1) {
            Write-Host "`nChi ra $n doan: co nhac nen hoac giong noi lien tuc, may khong tu tach duoc." -ForegroundColor Yellow
            Write-Host 'Hay nghe goc.mp3 roi chon 3 de tu nhap moc gio.'
        }
        Write-Host "`n  1. Xong, mo thu muc va trang nghe thu"
        Write-Host '  2. Doi do nhay (dinh vao nhau: thu -30; bi cat vun: thu -45)'
        Write-Host '  3. Tu nhap moc gio, vi du: 1.2-1.9, 0:03.5-0:04.1'
        $c = Read-Host 'Chon'
        if ($c -eq '2') {
            $x = Read-Host 'Muc im lang, tu -60 den -15'
            $so = 0
            if ([int]::TryParse($x, [ref]$so) -and $so -ge -60 -and $so -le -15) { $ds = TimDoan $file $so 0.12 $dai }
            else { Write-Host 'So chua dung, giu ket qua cu.' }
        }
        elseif ($c -eq '3') {
            try {
                $moi = @()
                foreach ($p in ((Read-Host 'Moc gio') -split ',\s+|;')) {
                    if (-not $p.Trim()) { continue }
                    $q = $p -split '-'
                    $a = DocGio $q[0]; $b = DocGio $q[1]
                    if ($b -le $a -or $a -ge $dai) { throw 'moc gio sai' }
                    $moi += , @($a, $b)
                }
                if ($moi.Count) { $ds = $moi }
            }
            catch { Write-Host 'Chua hieu moc gio, giu ket qua cu.' -ForegroundColor Yellow }
        }
        else { return }
    }
}

function ThuMucMoi($ten) {
    $sach = (($ten -replace '[^\w\- ]', '') -replace '\s+', ' ').Trim()
    if ($sach.Length -gt 40) { $sach = $sach.Substring(0, 40).Trim() }
    if (-not $sach) { $sach = 'reel' }
    $t = Join-Path $OUT ("{0}_{1}" -f $sach, (Get-Date -Format 'yyyyMMdd-HHmmss'))
    New-Item -ItemType Directory -Force -Path $t | Out-Null
    return $t
}

function MoXem($t) {
    if ($env:SFX_TEST) { return }
    Start-Process explorer.exe "`"$t`""
    $h = Join-Path $t 'nghe-thu.html'
    if (Test-Path -LiteralPath $h) { Start-Process $h }
}

$thieu = @()
if (-not (Co 'yt-dlp')) { $thieu += 'winget install yt-dlp.yt-dlp' }
if (-not (Co 'ffmpeg')) { $thieu += 'winget install Gyan.FFmpeg' }
if ($thieu.Count) {
    Write-Host 'Con thieu phan mem. Mo PowerShell, chay tung dong sau roi mo lai file nay:' -ForegroundColor Yellow
    $thieu | ForEach-Object { Write-Host "    $_" }
    Read-Host 'Bam Enter de thoat'
    return
}

while ($true) {
    Write-Host "`n=============================================="
    Write-Host '           TAI VA TACH SFX'
    Write-Host '=============================================='
    Write-Host '  1. Dan link reel/video: tai MP3 roi tach tung tieng'
    Write-Host '  2. Dan link: chi tai MP3'
    Write-Host '  3. Tach tu file co san tren may'
    Write-Host '  4. Cap nhat yt-dlp (khi tai bi loi)'
    Write-Host '  0. Thoat'
    $chon = Read-Host 'Chon'
    try {
        if ($chon -eq '0' -or $chon -eq '') { break }
        elseif ($chon -eq '4') {
            Write-Host (Chay 'yt-dlp' @('-U'))
        }
        elseif ($chon -eq '1' -or $chon -eq '2') {
            $link = (Read-Host 'Dan link').Trim().Trim('"')
            if ($link -notmatch '^https?://') { Write-Host 'Link phai bat dau bang http.' -ForegroundColor Yellow; continue }
            $t = ThuMucMoi 'reel'
            $goc = @('-x', '--audio-format', 'mp3', '--audio-quality', '0', '--no-playlist', '-o', (Join-Path $t 'goc.%(ext)s'))
            Write-Host 'Dang tai...'
            $log = Chay 'yt-dlp' ($goc + @('--', $link))
            if (-not (Test-Path -LiteralPath (Join-Path $t 'goc.mp3'))) {
                Write-Host ($log -split "`n" | Select-Object -Last 3 | Out-String) -ForegroundColor Yellow
                Write-Host 'Khong tai duoc. Co the reel can dang nhap, hoac yt-dlp da cu (chon 4).'
                $tr = Read-Host 'Neu ban da dang nhap Facebook tren Firefox, go firefox de thu lai. Enter de bo qua'
                if ($tr -eq 'firefox') { $log = Chay 'yt-dlp' (@('--cookies-from-browser', 'firefox') + $goc + @('--', $link)) }
            }
            if (-not (Test-Path -LiteralPath (Join-Path $t 'goc.mp3'))) {
                Write-Host 'Van chua tai duoc. Cach khac: tai video bang tay roi chon 3.' -ForegroundColor Red
                Remove-Item -LiteralPath $t -Recurse; continue
            }
            "Link goc: $link" | Set-Content -LiteralPath (Join-Path $t 'NGUON.txt') -Encoding ASCII
            if ($chon -eq '1') { Tach $t }
            Write-Host "`nDa luu tai: $t" -ForegroundColor Green
            MoXem $t
        }
        elseif ($chon -eq '3') {
            $f = (Read-Host 'Keo tha file vao day roi bam Enter').Trim().Trim('"').Trim("'")
            if (-not (Test-Path -LiteralPath $f)) { Write-Host 'Khong thay file.' -ForegroundColor Yellow; continue }
            $t = ThuMucMoi ([IO.Path]::GetFileNameWithoutExtension($f))
            $log = Chay 'ffmpeg' @('-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-i', $f, '-vn', '-b:a', '320k', (Join-Path $t 'goc.mp3'))
            if (-not (Test-Path -LiteralPath (Join-Path $t 'goc.mp3'))) { Write-Host "File khong co tieng: $log" -ForegroundColor Red; Remove-Item -LiteralPath $t -Recurse; continue }
            Tach $t
            Write-Host "`nDa luu tai: $t" -ForegroundColor Green
            MoXem $t
        }
    }
    catch { Write-Host "Co loi: $($_.Exception.Message)" -ForegroundColor Red }
}
