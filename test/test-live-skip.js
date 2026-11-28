const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

for (const [runner, report] of [
  ["run-test.js", "test-results.json"],
  ["run-test-v3.js", "test-results-v3.json"]
]) {
  test(`${runner} skips without live opt-in and preserves recorded results`, () => {
    const reportPath = path.join(__dirname, report);
    const before = fs.readFileSync(reportPath);
    const env = { ...process.env, RUN_LIVE_JUDGE: "0", CODEX_BIN: "__unavailable_live_judge__" };
    delete env.NODE_TEST_CONTEXT;
    const result = spawnSync(process.execPath, ["--test", "--test-reporter=tap", path.join(__dirname, runner)], {
      encoding: "utf8",
      timeout: 10000,
      env
    });
    assert.equal(result.error, undefined);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /# SKIP .*RUN_LIVE_JUDGE=1/);
    assert.match(result.stdout, /# skipped 1/);
    assert.doesNotMatch(result.stdout, /SCORING:|JUDGE FAILED/);
    assert.deepEqual(fs.readFileSync(reportPath), before);
  });
}
