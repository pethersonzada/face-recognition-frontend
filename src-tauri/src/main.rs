#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use serde_json::Value;
use std::{io::Write, process::{Command, Stdio}, sync::Mutex};

#[tauri::command]
async fn studio_command(request: Value, state: tauri::State<'_, Mutex<()>>) -> Result<Value, String> {
    let _guard = state.lock().map_err(|_| "Motor indisponível.")?;
    let action = request.get("action").and_then(Value::as_str).unwrap_or("");
    if !matches!(action, "people.list" | "people.add" | "people.active" | "people.revoke" | "attendance.manual" | "attendance.history") {
        return Err("Comando não permitido.".into());
    }
    // Development only: production must ship a verified, bundled sidecar.
    if !cfg!(debug_assertions) {
        return Err("Motor de produção ainda não empacotado.".into());
    }
    let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../desktop");
    let python = if cfg!(windows) { "python" } else { "python3" };
    let mut child = Command::new(python).args(["-m", "face_capture.studio_bridge"])
        .current_dir(root).stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null())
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
