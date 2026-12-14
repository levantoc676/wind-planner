use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine as _};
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

#[tauri::command]
fn load_data(app: AppHandle) -> Result<Option<String>, String> {
    let p = data_file(&app)?;
    if !p.exists() {
        return Ok(None);
    }
    match std::fs::read_to_string(&p) {
        Ok(s) if serde_json::from_str::<Value>(&s).is_ok() => Ok(Some(s)),
        // File hỏng -> thử bản sao lưu gần nhất
        _ => {
            let bak = p.with_extension("json.bak");
            Ok(std::fs::read_to_string(bak).ok())
        }
    }
}

#[tauri::command]
fn save_data(app: AppHandle, data: String) -> Result<(), String> {
    let p = data_file(&app)?;
    let tmp = p.with_extension("json.tmp");
    std::fs::write(&tmp, data.as_bytes()).map_err(err)?;
    if p.exists() {
        let _ = std::fs::copy(&p, p.with_extension("json.bak"));
    }
    std::fs::rename(&tmp, &p).map_err(err)
}

#[tauri::command]
fn data_path(app: AppHandle) -> Result<String, String> {
    Ok(data_file(&app)?.to_string_lossy().to_string())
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
    Ok(std::fs::read_to_string(sound_file(&app)?).ok())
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

// Quyền tối thiểu: quản lý sự kiện + xem danh sách lịch (không xoá/chia sẻ được cả cuốn lịch)
const SCOPES: &str = "openid email profile https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly";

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
async fn google_auth(client_id: String, client_secret: String) -> Result<Value, String> {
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
        .append_pair("scope", SCOPES)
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
    if parsed.scheme() != "https" || !(host == "www.googleapis.com" || host == "oauth2.googleapis.com") {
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
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        // Thông báo hệ thống cho nhắc việc / Pomodoro
        .plugin(tauri_plugin_notification::init())
        .invoke_handler(tauri::generate_handler![
            load_data,
            save_data,
            data_path,
            open_url,
            open_data_dir,
            save_sound,
            load_sound,
            google_auth,
            google_refresh,
            google_api
        ])
        .run(tauri::generate_context!())
        .expect("không khởi động được Wind Planner");
}
