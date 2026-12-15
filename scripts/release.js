#!/usr/bin/env node
/* Phát hành bản mới: tăng version, commit, tạo tag, push. GitHub Actions thấy tag v* sẽ build, ký và đăng bộ cài.
   Dùng:  npm run release -- patch|minor|major|1.2.3  [--notes "Những gì thay đổi"] [--dry-run] [--no-push]
   Ghi chú (--notes) nằm trong tag, hiện trong hộp hỏi cập nhật của app. Mỗi ý một dòng: dùng \n hoặc gõ nhiều dòng trong ngoặc kép.
   Version chỉ ghi ở package.json; tauri.conf.json đọc từ đó; script này chép sang Cargo.toml và Cargo.lock. */
"use strict";
const fs = require("fs");
const path = require("path");
const { execSync, execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const P = f => path.join(ROOT, f);
const args = process.argv.slice(2);
const dry = args.includes("--dry-run");
const noPush = args.includes("--no-push");
const notesAt = args.indexOf("--notes");
const notes = notesAt >= 0 ? String(args[notesAt + 1] || "").replace(/\\n/g, "\n").trim() : "";
const kind = args.find((a, i) => !a.startsWith("--") && i !== notesAt + 1) || "patch";
const sh = (cmd, opts = {}) => execSync(cmd, { cwd: ROOT, stdio: opts.quiet ? "pipe" : "inherit", encoding: "utf8" });
const fail = msg => { console.error("✖ " + msg); process.exit(1); };

function bump(v, k) {
  if (/^\d+\.\d+\.\d+$/.test(k)) return k;
  const [a, b, c] = v.split(".").map(Number);
  if (k === "major") return `${a + 1}.0.0`;
  if (k === "minor") return `${a}.${b + 1}.0`;
  if (k === "patch") return `${a}.${b}.${c + 1}`;
  fail(`Không hiểu "${k}". Dùng patch, minor, major hoặc số version như 1.2.3`);
}
const newer = (x, y) => { const a = x.split(".").map(Number), b = y.split(".").map(Number); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };

/** Ghi version vào Cargo.toml ([package]) và Cargo.lock (gói wind-planner) */
function syncCargo(version) {
  const toml = P("src-tauri/Cargo.toml");
  const t = fs.readFileSync(toml, "utf8");
  const t2 = t.replace(/(\[package\][^[]*?\nversion\s*=\s*")[^"]*(")/, (_, a, b) => a + version + b);
  if (t2 === t && !t.includes(`version = "${version}"`)) fail("Không tìm thấy version trong Cargo.toml");
  const lock = P("src-tauri/Cargo.lock");
  const l = fs.readFileSync(lock, "utf8");
  const l2 = l.replace(/(\[\[package\]\]\r?\nname = "wind-planner"\r?\nversion = ")[^"]*(")/, (_, a, b) => a + version + b);
  if (!dry) { fs.writeFileSync(toml, t2); fs.writeFileSync(lock, l2); }
}

const pkgFile = P("package.json");
const pkg = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
const version = bump(pkg.version, kind);
if (!newer(version, pkg.version)) fail(`Version mới (${version}) phải lớn hơn version hiện tại (${pkg.version})`);

if (args.includes("--sync-only")) { syncCargo(pkg.version); console.log("Đã chép version " + pkg.version + " sang Cargo.toml"); process.exit(0); }

const status = sh("git status --porcelain --untracked-files=no", { quiet: true }).trim();
if (status && !dry) fail("Còn thay đổi chưa commit:\n" + status);
const branch = sh("git rev-parse --abbrev-ref HEAD", { quiet: true }).trim();
if (branch !== "main" && !dry) fail(`Đang ở nhánh "${branch}". Chỉ phát hành từ main.`);
const tag = "v" + version;
if (sh(`git tag --list ${tag}`, { quiet: true }).trim()) fail(`Tag ${tag} đã có`);

console.log(`${pkg.version} → ${version}${dry ? "  (chạy thử, không ghi gì)" : ""}`);
console.log("Ghi chú: " + (notes || "(không có, sẽ dùng \"Wind Planner " + version + "\")"));
console.log("Chạy test…");
sh("npm test");
if (dry) process.exit(0);

pkg.version = version;
fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + "\n");
syncCargo(version);
sh("git add package.json src-tauri/Cargo.toml src-tauri/Cargo.lock");
sh(`git commit -m "Phát hành ${tag}"`);
execFileSync("git", ["tag", "-a", tag, "-m", notes || `Wind Planner ${version}`], { cwd: ROOT, stdio: "inherit" });
if (noPush) { console.log(`Đã tạo commit và tag ${tag}. Push bằng: git push && git push origin ${tag}`); process.exit(0); }
sh("git push");
sh(`git push origin ${tag}`);
console.log(`✔ Đã đẩy ${tag}. Xem tiến độ build ở tab Actions trên GitHub.`);
