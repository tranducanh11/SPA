const { spawn } = require("child_process");
const path = require("path");

// Tự động chạy song song Backend (8081) và Frontend Vite (5173) khi mở StackBlitz
const serverProc = spawn(process.execPath, [path.join(__dirname, "server", "index.js")], {
  stdio: "inherit",
});

// Đợi Backend khởi động xong rồi mới mở Vite Preview
setTimeout(() => {
  const viteBin = path.join(__dirname, "node_modules", "vite", "bin", "vite.js");
  const clientProc = spawn(process.execPath, [viteBin], {
    stdio: "inherit",
  });

  clientProc.on("exit", (code) => {
    try {
      serverProc.kill();
    } catch (e) {}
    process.exit(code || 0);
  });
}, 800);

function cleanup() {
  try {
    serverProc.kill();
  } catch (e) {}
  process.exit(0);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
