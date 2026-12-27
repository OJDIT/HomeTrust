import { spawn, spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const node = process.execPath;
const serverUrl = "http://127.0.0.1:3000";

function run(args) {
  return new Promise((resolve) => {
    const child = spawn(node, args, { stdio: "inherit", env: process.env });
    child.once("error", (error) => {
      console.error(error);
      resolve(1);
    });
    child.once("exit", (code) => resolve(code ?? 1));
  });
}

async function waitForServer(server) {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Next.js server exited with code ${server.exitCode}.`);
    try {
      const response = await fetch(serverUrl, { signal: AbortSignal.timeout(2_000) });
      if (response.ok) return;
    } catch {
      // Keep waiting while Next.js starts.
    }
    await delay(500);
  }
  throw new Error("Next.js server did not become ready within 90 seconds.");
}

function stopServer(server) {
  if (server.exitCode !== null) return;
  if (process.platform === "win32" && server.pid) {
    spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], { stdio: "ignore" });
  } else if (server.pid) {
    try { process.kill(-server.pid, "SIGTERM"); } catch { server.kill("SIGTERM"); }
  } else {
    server.kill("SIGTERM");
  }
}

const buildCode = await run(["node_modules/next/dist/bin/next", "build"]);
if (buildCode !== 0) process.exit(buildCode);

const server = spawn(node, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1"], {
  stdio: "inherit",
  env: process.env,
  detached: process.platform !== "win32",
});
server.unref();

try {
  await waitForServer(server);
  const testCode = await run(["node_modules/@playwright/test/cli.js", "test"]);
  process.exitCode = testCode;
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  stopServer(server);
}
