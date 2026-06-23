// services/rust/handler.rs — Rust backend. DELIBERATELY VULNERABLE TEST FIXTURE.
use std::process::Command;

const API_KEY: &str = "sk_live_FAKE_rust_service_key_00000";   // VULN(hardcoded-secret)

// VULN(command-injection): sh -c with user input
pub fn ping(host: &str) -> Vec<u8> {
    Command::new("sh").arg("-c").arg(format!("ping -c 1 {}", host)) // VULN(command-injection)
        .output().unwrap().stdout
}

// VULN(sql-injection): query string built with format!
pub fn user_query(id: &str) -> String {
    format!("SELECT * FROM users WHERE id = {}", id)            // VULN(sqli)
}

// VULN(path-traversal): user filename joined into a path
pub fn read(name: &str) -> std::io::Result<String> {
    std::fs::read_to_string(format!("/var/data/{}", name))      // VULN(path-traversal)
}

// VULN(unsafe-memory): unchecked unsafe block / raw pointer deref
pub unsafe fn deref(p: *const i64) -> i64 { *p }                // VULN(unsafe-deref)

// VULN(ssrf): request to user-supplied URL (pseudo)
pub fn fetch(url: &str) -> String {
    format!("GET {}", url)                                      // VULN(ssrf)
}

// VULN(panic-dos): unwrap on attacker-controlled parse -> panic / DoS
pub fn parse(n: &str) -> i64 { n.parse::<i64>().unwrap() }      // VULN(unwrap-panic)
