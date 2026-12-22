#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use serde_json::Value;
use tauri::Manager;
use std::{io::Write, process::{Command, Stdio}, sync::Mutex};

#[tauri::command]
async fn studio_command(request: Value, app: tauri::AppHandle, state: tauri::State<'_, Mutex<()>>) -> Result<Value, String> {
    let _guard = state.lock().map_err(|_| "Motor indisponível.")?;
    let action = request.get("action").and_then(Value::as_str).unwrap_or("");
    if !matches!(action, "privacy.notice" | "privacy.accept" | "biometrics.enroll" | "biometrics.recognize" | "people.list" | "people.add" | "people.active" | "people.revoke" | "people.delete" | "settings.get" | "settings.cooldown" | "attendance.lookup" | "attendance.manual" | "attendance.history" | "reports.export") {
        return Err("Comando não permitido.".into());
    }
    if request.to_string().len() > 25 * 1024 * 1024 {
        return Err("Solicitação acima do limite de 25 MB.".into());
    }
    let mut command = if cfg!(debug_assertions) {
        let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../desktop");
        let mut cmd = Command::new(if cfg!(windows) { "python" } else { "python3" });
        cmd.args(["-m", "face_capture.studio_bridge"]).current_dir(root);
        cmd
    } else {
        let root = app.path().resource_dir().map_err(|_| "Recursos indisponíveis.")?;
        let binary = root.join("engine").join(if cfg!(windows) { "studio-engine.exe" } else { "studio-engine" });
        Command::new(binary)
    };
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }
    let mut child = command.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null())
        .spawn().map_err(|_| "Não foi possível iniciar o motor Python.")?;
    let mut input = child.stdin.take().ok_or("Entrada indisponível.")?;
    writeln!(input, "{}", request).map_err(|_| "Falha de comunicação.")?;
    drop(input);
    let output = child.wait_with_output().map_err(|_| "Falha no motor.")?;
    if !output.status.success() { return Err("Motor encerrou com erro.".into()); }
    serde_json::from_slice(&output.stdout).map_err(|_| "Resposta inválida.".into())
}

fn main() {
    tauri::Builder::default().manage(Mutex::new(()))
        .invoke_handler(tauri::generate_handler![studio_command])
        .run(tauri::generate_context!()).expect("Falha ao iniciar Studio");
}
