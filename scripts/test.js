const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
// Expand filenames here so Node 20 works on Windows as well as POSIX shells.
const files = fs.readdirSync(path.join(root, "test"))
  .filter(file => /^(test-|run-test).*\.js$/.test(file))
  .sort().map(file => path.join("test", file));
const result = spawnSync(process.execPath, ["--test", ...files], {
  cwd: root,
  stdio: "inherit",
  // npm test is always offline, even if a shell has opted into manual live runs.
  env: { ...process.env, RUN_LIVE_JUDGE: "0" }
});
if (result.error) console.error("Unable to start the Node test runner.");
process.exitCode = result.status ?? 1;
