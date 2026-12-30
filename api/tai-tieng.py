"""Lấy tiếng từ link reel/video, trả về MP3.
GET /api/tai-tieng?link=<link công khai>
Chỉ nhận các trang trong TRANG, tối đa GIAY_TOI_DA giây. Không lưu gì lại trên máy chủ."""
import glob, json, os, re, shutil, subprocess, tempfile, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urljoin, urlsplit

TRANG = {"facebook.com": "facebook", "fb.watch": "facebook", "tiktok.com": "tiktok", "instagram.com": "instagram",
         "youtube.com": "youtube", "youtu.be": "youtube"}
GIAY_TOI_DA = 300
BYTE_TOI_DA = 4_200_000   # Vercel giới hạn 4,5 MB mỗi lần trả lời


class Loi(Exception):
    def __init__(self, ma, chu):
        super().__init__(chu)
        self.ma = ma


def kiem_link(link):
    link = (link or "").strip()
    u = urlsplit(link)
    host = (u.hostname or "").lower()
    if len(link) > 2000 or u.scheme not in ("http", "https") or u.username or u.port:
        raise Loi(400, "Link chưa đúng. Hãy dán nguyên link bắt đầu bằng https.")
    for t in TRANG:
        if host == t or host.endswith("." + t):
            return link
    raise Loi(400, "Chỉ hỗ trợ link Facebook, TikTok, Instagram và YouTube.")


class KhongTuChuyen(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def link_that(link):
    """Link chia sẻ (facebook.com/share, fb.watch…) chỉ chuyển hướng sang link thật. Mỗi lần chuyển đều kiểm tra lại trang."""
    mo = urllib.request.build_opener(KhongTuChuyen)
    for _ in range(5):
        u = urlsplit(link)
        if not (u.hostname.lower().endswith("fb.watch") or "/share/" in u.path):
            return link
        yc = urllib.request.Request(link, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
                                                   "Accept": "text/html", "Accept-Language": "en-US,en;q=0.9", "Sec-Fetch-Mode": "navigate"})
        try:
            with mo.open(yc, timeout=15) as r:
                html = r.read(600_000).decode("utf-8", "replace")
            m = re.search(r'(?:rel="canonical" href|property="og:url" content)="([^"]+)"', html)
            toi = m and m.group(1).replace("&amp;", "&")
        except urllib.error.HTTPError as e:
            toi = e.headers.get("Location")
        if not toi:
            raise Loi(502, "Facebook không cho máy chủ mở link này.")
        toi = kiem_link(urljoin(link, toi))
        if "/login" in urlsplit(toi).path:
            raise Loi(502, "Facebook bắt đăng nhập mới xem được link này.")
        link = toi
    return link


def toc_do(giay):
    """kbps cao nhất mà file vẫn vừa giới hạn"""
    vua = BYTE_TOI_DA * 8 / 1000 / max(giay, 1)
    return next((k for k in (320, 256, 192, 160, 128, 112, 96) if k <= vua), 96)


def lay(link, muc):
    import imageio_ffmpeg
    import yt_dlp
    ff = imageio_ffmpeg.get_ffmpeg_exe()

    def loc(info, *, incomplete=False):
        if info.get("is_live"):
            return "đang phát trực tiếp"
        if (info.get("duration") or 0) > GIAY_TOI_DA:
            return "dài quá"
        return None

    chon = {"quiet": True, "no_warnings": True, "noplaylist": True, "format": "ba/b/w", "outtmpl": os.path.join(muc, "goc.%(ext)s"),
            "max_filesize": 80_000_000, "socket_timeout": 15, "retries": 1, "cachedir": False, "match_filter": loc, "playlist_items": "1",
            "allowed_extractors": ["facebook.*", "tiktok.*", "vm.tiktok", "instagram.*", "youtube.*"]}
    try:
        with yt_dlp.YoutubeDL(chon) as y:
            info = y.extract_info(link, download=True)
    except yt_dlp.utils.DownloadError as e:
        raise Loi(502, re.sub(r"\x1b\[[0-9;]*m", "", str(e))[:300])
    if info and info.get("entries"):
        info = next(iter(info["entries"]), None) or {}
    goc = glob.glob(os.path.join(muc, "goc.*"))
    if not goc:
        raise Loi(413, f"Video dài quá {GIAY_TOI_DA // 60} phút hoặc không có tiếng.")
    giay = float((info or {}).get("duration") or 60)
    ra = os.path.join(muc, "ra.mp3")
    r = subprocess.run([ff, "-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-i", goc[0], "-vn", "-t", str(GIAY_TOI_DA),
                        "-b:a", f"{toc_do(giay)}k", ra], capture_output=True, timeout=120)
    if r.returncode or not os.path.exists(ra):
        raise Loi(422, "Video này không có tiếng.")
    with open(ra, "rb") as f:
        return f.read(), (info or {}).get("title") or "reel", giay


class handler(BaseHTTPRequestHandler):
    def tra(self, ma, loai, body, them=()):
        self.send_response(ma)
        self.send_header("Content-Type", loai)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        for k, v in them:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        q = parse_qs(urlsplit(self.path).query)
        muc = tempfile.mkdtemp()
        try:
            that = link_that(kiem_link(q.get("link", [""])[0]))
            mp3, ten, giay = lay(that, muc)
            self.tra(200, "application/json", json.dumps({"ten": ten, "giay": giay, "byte": len(mp3), "that": that}).encode())
        except Loi as e:
            self.tra(e.ma, "application/json; charset=utf-8", json.dumps({"loi": str(e)}, ensure_ascii=False).encode())
        except Exception as e:
            self.tra(500, "application/json; charset=utf-8", json.dumps({"loi": repr(e)[:300]}, ensure_ascii=False).encode())
        finally:
            shutil.rmtree(muc, ignore_errors=True)
