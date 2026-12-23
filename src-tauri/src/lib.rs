use base64::{engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD}, Engine as _};
use rand::{distributions::Alphanumeric, Rng};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::collections::HashMap;
use std::path::PathBuf;
use std::time::Duration;
use tauri::{AppHandle, Manager};
use tauri_plugin_autostart::MacosLauncher;
use tokio::io::{AsyncReadExt, AsyncWriteExt};

fn err<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

// ---------------- Dữ liệu: data.json trong thư mục dữ liệu của app ----------------

fn data_file(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(err)?;
    std::fs::create_dir_all(&dir).map_err(err)?;
    Ok(dir.join("data.json"))
}

// Bản dev dùng identifier riêng (vn.wind.planner.dev, xem tauri.dev.conf.json) nên có thư mục dữ liệu riêng.
// Lần đầu chạy bản dev: đọc một bản sao từ thư mục của bản cài, không bao giờ ghi vào đó.
const DEV_SUFFIX: &str = ".dev";

fn prod_file(app: &AppHandle, name: &str) -> Option<PathBuf> {
    let id = &app.config().identifier;
    let prod_id = id.strip_suffix(DEV_SUFFIX)?;
    let dir = app.path().app_data_dir().ok()?;
    Some(dir.with_file_name(prod_id).join(name))
}

fn read_json(p: &std::path::Path) -> Option<String> {
    let s = std::fs::read_to_string(p).ok()?;
    serde_json::from_str::<Value>(&s).ok().map(|_| s)
}

fn backup_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = data_file(app)?.with_file_name("backups");
    std::fs::create_dir_all(&dir).map_err(err)?;
    Ok(dir)
}

/// Giữ lại `keep` file mới nhất có tên bắt đầu bằng `prefix` (tên file chứa ngày/giờ nên sắp theo tên là theo thời gian)
fn prune_backups(dir: &std::path::Path, prefix: &str, keep: usize) {
    let Ok(rd) = std::fs::read_dir(dir) else { return };
    let mut names: Vec<String> = rd
        .filter_map(|e| e.ok().map(|e| e.file_name().to_string_lossy().to_string()))
        .filter(|n| n.starts_with(prefix) && n.ends_with(".json"))
        .collect();
    names.sort();
    names.reverse();
    for n in names.into_iter().skip(keep) {
        let _ = std::fs::remove_file(dir.join(n));
    }
}

const DAILY_PREFIX: &str = "data-";
const DAILY_KEEP: usize = 7;
const SNAP_PREFIX: &str = "snap-";
const SNAP_KEEP: usize = 10;

fn is_day(s: &str) -> bool {
    let b = s.as_bytes();
    b.len() == 10 && b.iter().enumerate().all(|(i, c)| if i == 4 || i == 7 { *c == b'-' } else { c.is_ascii_digit() })
}

#[tauri::command]
fn load_data(app: AppHandle) -> Result<Option<String>, String> {
    let p = data_file(&app)?;
    if !p.exists() {
        return Ok(prod_file(&app, "data.json").and_then(|f| read_json(&f)));
    }
    if let Some(s) = read_json(&p) {
        return Ok(Some(s));
    }
    // File hỏng -> thử data.json.bak, rồi tới bản sao lưu hằng ngày mới nhất
    if let Some(s) = read_json(&p.with_extension("json.bak")) {
        return Ok(Some(s));
    }
    let dir = backup_dir(&app)?;
    let mut names: Vec<String> = std::fs::read_dir(&dir)
        .map_err(err)?
        .filter_map(|e| e.ok().map(|e| e.file_name().to_string_lossy().to_string()))
        .filter(|n| n.starts_with(DAILY_PREFIX) && n.ends_with(".json"))
        .collect();
    names.sort();
    Ok(names.iter().rev().find_map(|n| read_json(&dir.join(n))))
}

/// Ghi data.json an toàn (ghi file tạm rồi đổi tên). `day` (YYYY-MM-DD, giờ máy):
/// lần lưu đầu tiên trong ngày chép bản cũ vào backups/data-<day>.json, giữ 7 ngày gần nhất.
#[tauri::command]
fn save_data(app: AppHandle, data: String, day: Option<String>) -> Result<(), String> {
    let p = data_file(&app)?;
    let tmp = p.with_extension("json.tmp");
    std::fs::write(&tmp, data.as_bytes()).map_err(err)?;
    if let Some(old) = read_json(&p) {
        let _ = std::fs::write(p.with_extension("json.bak"), old.as_bytes());
        if let Some(day) = day.filter(|d| is_day(d)) {
            if let Ok(dir) = backup_dir(&app) {
                let f = dir.join(format!("{DAILY_PREFIX}{day}.json"));
                if !f.exists() {
                    let _ = std::fs::write(&f, old.as_bytes());
                    prune_backups(&dir, DAILY_PREFIX, DAILY_KEEP);
                }
            }
        }
    }
    std::fs::rename(&tmp, &p).map_err(err)
}

/// Chụp một bản sao lưu có tên (trước khi chuyển đổi dữ liệu, trước khi khôi phục từ file…), giữ 10 bản gần nhất
#[tauri::command]
fn backup_data(app: AppHandle, name: String, data: String) -> Result<String, String> {
    if name.is_empty() || !name.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') {
        return Err("Tên bản sao lưu không hợp lệ".into());
    }
    serde_json::from_str::<Value>(&data).map_err(err)?;
    let secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_err(err)?
        .as_secs();
    let dir = backup_dir(&app)?;
    let f = dir.join(format!("{SNAP_PREFIX}{secs}-{name}.json"));
    std::fs::write(&f, data.as_bytes()).map_err(err)?;
    prune_backups(&dir, SNAP_PREFIX, SNAP_KEEP);
    Ok(f.to_string_lossy().to_string())
}

#[tauri::command]
fn data_path(app: AppHandle) -> Result<String, String> {
    Ok(data_file(&app)?.to_string_lossy().to_string())
}

// ---------- Thông tin app, tự khởi động ----------

/// Tham số plugin autostart gắn vào lệnh khởi động cùng máy
const AUTOSTART_ARG: &str = "--autostart";

fn started_by_autostart() -> bool {
    std::env::args().any(|a| a == AUTOSTART_ARG)
}

/// version: số phiên bản; dev: bản build debug (npm run dev); autostart: app vừa được mở khi bật máy
#[tauri::command]
fn app_info(app: AppHandle) -> Value {
    json!({
        "version": app.package_info().version.to_string(),
        "dev": cfg!(debug_assertions),
        "autostart": started_by_autostart(),
        "host": std::env::var("COMPUTERNAME").unwrap_or_default(),
        "keyring": true,
    })
}

/// Bản dev không tự khởi động: xoá mục khởi động cũ nếu nó trỏ vào exe trong thư mục target (bản dev).
/// Không gọi plugin autostart disable, vì bản dev và bản cài dùng chung tên mục "Wind Planner".
#[cfg(all(debug_assertions, windows))]
fn remove_dev_autostart(app: &AppHandle) {
    use std::os::windows::process::CommandExt;
    const NO_WINDOW: u32 = 0x08000000;
    const RUN: &str = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";
    const APPROVED: &str = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run";
    let reg = |args: &[&str]| std::process::Command::new("reg").args(args).creation_flags(NO_WINDOW).output();
    let name = app.package_info().name.clone();
    let Ok(out) = reg(&["query", RUN, "/v", &name]) else { return };
    let text = String::from_utf8_lossy(&out.stdout).to_lowercase();
    if out.status.success() && text.contains(r"\target\") {
        let _ = reg(&["delete", RUN, "/v", &name, "/f"]);
        let _ = reg(&["delete", APPROVED, "/v", &name, "/f"]);
    }
}

// ---------------- Nhạc báo thức tự chọn: lưu dạng data URL trong alarm-sound.txt ----------------

fn sound_file(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(data_file(app)?.with_file_name("alarm-sound.txt"))
}

#[tauri::command]
fn save_sound(app: AppHandle, data: String) -> Result<(), String> {
    if !data.starts_with("data:audio/") {
        return Err("Không phải file âm thanh".into());
    }
    std::fs::write(sound_file(&app)?, data.as_bytes()).map_err(err)
}

#[tauri::command]
fn load_sound(app: AppHandle) -> Result<Option<String>, String> {
    let p = sound_file(&app)?;
    if !p.exists() {
        // Bản dev lần đầu: dùng nhạc đã chọn ở bản cài
        return Ok(prod_file(&app, "alarm-sound.txt").and_then(|f| std::fs::read_to_string(f).ok()));
    }
    Ok(std::fs::read_to_string(p).ok())
}

fn open_target(target: &str) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        std::process::Command::new("rundll32")
            .args(["url.dll,FileProtocolHandler", target])
            .creation_flags(0x08000000)
            .spawn()
            .map_err(err)?;
    }
    #[cfg(target_os = "macos")]
    std::process::Command::new("open").arg(target).spawn().map_err(err)?;
    #[cfg(all(unix, not(target_os = "macos")))]
    std::process::Command::new("xdg-open").arg(target).spawn().map_err(err)?;
    Ok(())
}

/// Mở link https trong trình duyệt mặc định
#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return Err("Chỉ mở được link http(s)".into());
    }
    open_target(&url)
}

/// Mở thư mục chứa data.json
#[tauri::command]
fn open_data_dir(app: AppHandle) -> Result<(), String> {
    let p = data_file(&app)?;
    let dir = p.parent().ok_or("không có thư mục")?;
    open_target(&dir.to_string_lossy())
}

// ---------------- Google OAuth (Desktop app, PKCE + loopback) ----------------

// Quyền tối thiểu: quản lý sự kiện và việc (Google Tasks) + xem danh sách lịch (không xoá/chia sẻ được cả cuốn lịch)
const SCOPES: &str = "openid email profile https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly https://www.googleapis.com/auth/tasks";
/// Quyền Drive chỉ cho các file do app tạo (đồng bộ dữ liệu giữa các máy)
const DRIVE_SCOPE: &str = "https://www.googleapis.com/auth/drive.file";

fn rand_str(n: usize) -> String {
    rand::thread_rng().sample_iter(&Alphanumeric).take(n).map(char::from).collect()
}

async fn token_request(form: &[(&str, &str)]) -> Result<Value, String> {
    let res = reqwest::Client::new()
        .post("https://oauth2.googleapis.com/token")
        .form(form)
        .send()
        .await
        .map_err(err)?;
    let status = res.status();
    let body: Value = res.json().await.map_err(err)?;
    if !status.is_success() {
        return Err(format!(
            "Google từ chối ({}): {}",
            status.as_u16(),
            body.get("error_description").or(body.get("error")).unwrap_or(&body)
        ));
    }
    Ok(body)
}

const DONE_PAGE: &str = "<!doctype html><meta charset=utf-8><title>Wind Planner</title><body style=\"font-family:Segoe UI,sans-serif;background:#f7f0e6;color:#2a1d12;display:grid;place-items:center;height:100vh;margin:0\"><div style=\"text-align:center\"><div style=\"font-size:56px\">🐯</div><h2>Đã kết nối Google với Wind Planner</h2><p>Bạn có thể đóng tab này và quay lại app.</p></div>";

#[tauri::command]
async fn google_auth(client_id: String, client_secret: String, drive: Option<bool>) -> Result<Value, String> {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.map_err(err)?;
    let port = listener.local_addr().map_err(err)?.port();
    let redirect = format!("http://127.0.0.1:{port}");
    let verifier = rand_str(64);
    let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
    let state = rand_str(24);

    let mut url = url::Url::parse("https://accounts.google.com/o/oauth2/v2/auth").unwrap();
    url.query_pairs_mut()
        .append_pair("client_id", &client_id)
        .append_pair("redirect_uri", &redirect)
        .append_pair("response_type", "code")
        .append_pair("scope", &if drive.unwrap_or(false) { format!("{SCOPES} {DRIVE_SCOPE}") } else { SCOPES.to_string() })
        .append_pair("include_granted_scopes", "true")
        .append_pair("code_challenge", &challenge)
        .append_pair("code_challenge_method", "S256")
        .append_pair("state", &state)
        .append_pair("access_type", "offline")
        .append_pair("prompt", "consent select_account");
    open_target(url.as_str())?;

    // Chờ Google chuyển hướng về 127.0.0.1 (tối đa 5 phút)
    let wait = async {
        loop {
            let (mut sock, _) = listener.accept().await.map_err(err)?;
            let mut buf = vec![0u8; 16384];
            let n = match tokio::time::timeout(Duration::from_secs(5), sock.read(&mut buf)).await {
                Ok(Ok(n)) if n > 0 => n,
                _ => continue, // kết nối "mồi" của trình duyệt
            };
            let req = String::from_utf8_lossy(&buf[..n]).to_string();
            let path = req.lines().next().and_then(|l| l.split_whitespace().nth(1)).unwrap_or("/").to_string();
            let u = url::Url::parse(&format!("http://localhost{path}")).map_err(err)?;
            let q: HashMap<String, String> = u.query_pairs().into_owned().collect();
            if !q.contains_key("code") && !q.contains_key("error") {
                let _ = sock.write_all(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").await;
                continue;
            }
            let resp = format!(
                "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                DONE_PAGE.len(),
                DONE_PAGE
            );
            let _ = sock.write_all(resp.as_bytes()).await;
            let _ = sock.shutdown().await;
            return Ok::<HashMap<String, String>, String>(q);
        }
    };
    let q = tokio::time::timeout(Duration::from_secs(300), wait)
        .await
        .map_err(|_| "Hết thời gian chờ đăng nhập Google (5 phút)".to_string())??;

    if let Some(e) = q.get("error") {
        return Err(format!("Đăng nhập bị huỷ: {e}"));
    }
    if q.get("state") != Some(&state) {
        return Err("Sai mã state, vui lòng thử lại".into());
    }
    let code = q.get("code").ok_or("Không nhận được mã đăng nhập")?;

    let mut tok = token_request(&[
        ("code", code.as_str()),
        ("client_id", &client_id),
        ("client_secret", &client_secret),
        ("redirect_uri", &redirect),
        ("grant_type", "authorization_code"),
        ("code_verifier", &verifier),
    ])
    .await?;

    let access = tok["access_token"].as_str().unwrap_or_default().to_string();
    let info: Value = reqwest::Client::new()
        .get("https://openidconnect.googleapis.com/v1/userinfo")
        .bearer_auth(&access)
        .send()
        .await
        .map_err(err)?
        .json()
        .await
        .map_err(err)?;
    tok["email"] = info["email"].clone();
    tok["name"] = info["name"].clone();
    tok["picture"] = info["picture"].clone();
    Ok(tok)
}

#[tauri::command]
async fn google_refresh(client_id: String, client_secret: String, refresh_token: String) -> Result<Value, String> {
    token_request(&[
        ("client_id", client_id.as_str()),
        ("client_secret", client_secret.as_str()),
        ("refresh_token", refresh_token.as_str()),
        ("grant_type", "refresh_token"),
    ])
    .await
}

/// Gọi Google API (chỉ cho phép *.googleapis.com) — tránh vấn đề CORS trong WebView
#[tauri::command]
async fn google_api(method: String, url: String, token: String, body: Option<Value>) -> Result<Value, String> {
    let parsed = url::Url::parse(&url).map_err(err)?;
    let host = parsed.host_str().unwrap_or_default();
    if parsed.scheme() != "https" || !(host == "www.googleapis.com" || host == "oauth2.googleapis.com" || host == "tasks.googleapis.com") {
        return Err("URL không được phép".into());
    }
    let m = reqwest::Method::from_bytes(method.to_uppercase().as_bytes()).map_err(err)?;
    let mut req = reqwest::Client::new().request(m, parsed).bearer_auth(token);
    if let Some(b) = body {
        req = req.json(&b);
    }
    let res = req.send().await.map_err(err)?;
    let status = res.status().as_u16();
    let text = res.text().await.map_err(err)?;
    let body: Value = serde_json::from_str(&text).unwrap_or(json!(text));
    Ok(json!({ "status": status, "body": body }))
}

// ---------------- Ảnh nền (chỉ bản .exe) ----------------
const IMG_MAX: u64 = 20 * 1024 * 1024;

/// Nhận diện ảnh bằng vài byte đầu file (không tin đuôi file): JPG, PNG, WebP
fn image_mime(b: &[u8]) -> Option<&'static str> {
    if b.starts_with(&[0xFF, 0xD8, 0xFF]) {
        Some("image/jpeg")
    } else if b.starts_with(b"\x89PNG\r\n\x1a\n") {
        Some("image/png")
    } else if b.len() > 12 && &b[0..4] == b"RIFF" && &b[8..12] == b"WEBP" {
        Some("image/webp")
    } else {
        None
    }
}

fn read_image(path: &str) -> Result<String, String> {
    // Đường dẫn dán từ Explorer ("Copy as path") có ngoặc kép
    let p = PathBuf::from(path.trim().trim_matches('"'));
    let meta = std::fs::metadata(&p).map_err(|_| format!("Không thấy file ảnh: {}", p.display()))?;
    if !meta.is_file() {
        return Err("Đường dẫn không phải là file ảnh".into());
    }
    if meta.len() > IMG_MAX {
        return Err("Ảnh lớn hơn 20 MB, hãy chọn ảnh nhỏ hơn".into());
    }
    let bytes = std::fs::read(&p).map_err(err)?;
    let mime = image_mime(&bytes).ok_or("Chỉ nhận ảnh JPG, PNG hoặc WebP")?;
    Ok(format!("data:{mime};base64,{}", STANDARD.encode(&bytes)))
}

/// Đọc ảnh nền theo đường dẫn, trả về data URL để WebView hiển thị
#[tauri::command]
fn load_bg_image(path: String) -> Result<String, String> {
    read_image(&path)
}

/// Ảnh chọn bằng hộp chọn file: chép một bản vào thư mục dữ liệu của app (backgrounds/), trả về đường dẫn bản chép
#[tauri::command]
fn save_bg_image(app: AppHandle, name: String, data: String) -> Result<String, String> {
    let b64 = data.split_once(',').map(|(_, b)| b).unwrap_or(&data);
    let bytes = STANDARD.decode(b64).map_err(err)?;
    if bytes.len() as u64 > IMG_MAX {
        return Err("Ảnh lớn hơn 20 MB, hãy chọn ảnh nhỏ hơn".into());
    }
    let mime = image_mime(&bytes).ok_or("Chỉ nhận ảnh JPG, PNG hoặc WebP")?;
    let ext = match mime { "image/png" => "png", "image/webp" => "webp", _ => "jpg" };
    let stem: String = std::path::Path::new(&name).file_stem().and_then(|s| s.to_str()).unwrap_or("anh-nen")
        .chars().map(|c| if c.is_alphanumeric() || c == '-' || c == '_' || c == ' ' { c } else { '_' }).take(60).collect();
    let dir = data_file(&app)?.parent().ok_or("Không có thư mục dữ liệu")?.join("backgrounds");
    std::fs::create_dir_all(&dir).map_err(err)?;
    let path = dir.join(format!("{}.{ext}", if stem.trim().is_empty() { "anh-nen" } else { stem.trim() }));
    std::fs::write(&path, &bytes).map_err(err)?;
    Ok(path.to_string_lossy().to_string())
}

// ---------------- Lịch học chung với wind-interview ----------------
// Chỉ đọc và ghi đúng hai tên file cố định trong folder người dùng đã nhập.
const IV_IN: &str = "lich-hoc.json";
const IV_OUT: &str = "lich-hoc-planner.json";
const IV_MAX: u64 = 1024 * 1024;

fn interview_dir(dir: &str) -> Result<PathBuf, String> {
    let p = PathBuf::from(dir.trim().trim_matches('"'));
    if p.is_absolute() && p.is_dir() {
        Ok(p)
    } else {
        Err(format!("Không thấy folder: {}", p.display()))
    }
}

/// Lịch do wind-interview ghi; None nếu chưa có file
#[tauri::command]
fn interview_read(dir: String) -> Result<Option<String>, String> {
    let p = interview_dir(&dir)?.join(IV_IN);
    match std::fs::metadata(&p) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(e) => return Err(err(e)),
        Ok(m) if m.len() > IV_MAX => return Err(format!("{IV_IN} quá lớn")),
        Ok(_) => {}
    }
    std::fs::read_to_string(&p).map(Some).map_err(err)
}

/// Các lần tick ở Wind Planner (ghi file tạm rồi đổi tên)
#[tauri::command]
fn interview_write(dir: String, data: String) -> Result<(), String> {
    serde_json::from_str::<Value>(&data).map_err(err)?;
    let p = interview_dir(&dir)?.join(IV_OUT);
    let tmp = p.with_extension("json.tmp");
    std::fs::write(&tmp, data.as_bytes()).map_err(err)?;
    std::fs::rename(&tmp, &p).map_err(err)
}

// ---------------- Khoá bí mật: Windows Credential Manager ----------------
// Token Google (refresh token) không nằm trong data.json; mỗi bản (cài / dev) có kho riêng theo identifier.

fn secret_entry(app: &AppHandle, key: &str) -> Result<keyring::Entry, String> {
    keyring::Entry::new(&app.config().identifier, key).map_err(err)
}

#[tauri::command]
fn secret_get(app: AppHandle, key: String) -> Result<Option<String>, String> {
    match secret_entry(&app, &key)?.get_password() {
        Ok(v) => Ok(Some(v)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(err(e)),
    }
}

#[tauri::command]
fn secret_set(app: AppHandle, key: String, value: String) -> Result<(), String> {
    secret_entry(&app, &key)?.set_password(&value).map_err(err)
}

#[tauri::command]
fn secret_delete(app: AppHandle, key: String) -> Result<(), String> {
    match secret_entry(&app, &key)?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(e) => Err(err(e)),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Chỉ cho chạy 1 cửa sổ: mở lại app thì đưa cửa sổ cũ lên trước
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.show();
                let _ = w.set_focus();
            }
        }))
        // Tự khởi động cùng Windows (bật/tắt trong Cài đặt của app)
        // Lệnh khởi động kèm --autostart để app biết mình được mở khi bật máy
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, Some(vec![AUTOSTART_ARG])))
        // Thông báo hệ thống cho nhắc việc / Pomodoro
        .plugin(tauri_plugin_notification::init())
        // Tự cập nhật: kiểm tra latest.json (xem plugins.updater trong tauri.conf.json), tải bộ cài đã ký và cài
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            #[cfg(all(debug_assertions, windows))]
            remove_dev_autostart(app.handle());
            // Mở khi bật máy: cửa sổ mở to và lên trước
            if started_by_autostart() {
                if let Some(w) = app.get_webview_window("main") {
                    let _ = w.unminimize();
                    let _ = w.maximize();
                    let _ = w.show();
                    let _ = w.set_focus();
                }
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            load_data,
            save_data,
            backup_data,
            data_path,
            app_info,
            open_url,
            open_data_dir,
            save_sound,
            load_sound,
            google_auth,
            google_refresh,
            google_api,
            secret_get,
            secret_set,
            secret_delete,
            load_bg_image,
            save_bg_image,
            interview_read,
            interview_write
        ])
        .run(tauri::generate_context!())
        .expect("không khởi động được Wind Planner");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn doc_anh_duong_dan_co_dau_va_khoang_trang() {
        let dir = std::env::temp_dir().join("wind thử ảnh nền");
        std::fs::create_dir_all(&dir).unwrap();
        let png = dir.join("ảnh nền đẹp.png");
        std::fs::write(&png, b"\x89PNG\r\n\x1a\n0000").unwrap();
        let url = read_image(png.to_str().unwrap()).unwrap();
        assert!(url.starts_with("data:image/png;base64,"));
        // dán từ Explorer: có ngoặc kép hai đầu
        assert!(read_image(&format!("\"{}\"", png.display())).is_ok());
        // đuôi .png nhưng nội dung không phải ảnh
        let fake = dir.join("giả.png");
        std::fs::write(&fake, b"hello").unwrap();
        assert!(read_image(fake.to_str().unwrap()).unwrap_err().contains("JPG, PNG"));
        // file đã bị xoá hoặc đổi tên
        assert!(read_image(dir.join("không có.jpg").to_str().unwrap()).unwrap_err().contains("Không thấy"));
        let webp = dir.join("a.webp");
        std::fs::write(&webp, b"RIFF0000WEBPVP8 ").unwrap();
        assert!(read_image(webp.to_str().unwrap()).unwrap().starts_with("data:image/webp"));
        std::fs::remove_dir_all(&dir).ok();
    }
}
