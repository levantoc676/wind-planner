use tauri::Manager;
use tauri_plugin_autostart::MacosLauncher;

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
        .run(tauri::generate_context!())
        .expect("không khởi động được Wind Planner");
}
